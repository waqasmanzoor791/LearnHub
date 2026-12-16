const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

async function analytics(_req, res, next) {
  try {
    const [users, courses, enrollments, roleCounts] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }])
    ]);
    res.json({ users, courses, enrollments, roles: roleCounts.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {}) });
  } catch (error) { next(error); }
}

async function listUsers(_req, res, next) {
  try { res.json(await User.find().select('-password').sort({ createdAt: -1 })); }
  catch (error) { next(error); }
}

async function updateUser(req, res, next) {
  try {
    if (!['student', 'instructor', 'admin'].includes(req.body.role)) {
      return res.status(400).json({ message: 'Choose a valid role: student, instructor, or admin.' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (error) { next(error); }
}

async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    await Promise.all([
      Course.deleteMany({ instructor: req.params.id }),
      Enrollment.deleteMany({ student: req.params.id })
    ]);
    res.json({ message: 'User removed.' });
  } catch (error) { next(error); }
}

async function listCourses(_req, res, next) {
  try { res.json(await Course.find().populate('instructor', 'name email').sort({ createdAt: -1 })); }
  catch (error) { next(error); }
}

async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    await Enrollment.deleteMany({ course: course.id });
    res.json({ message: 'Course removed.' });
  } catch (error) { next(error); }
}

module.exports = { analytics, listUsers, updateUser, deleteUser, listCourses, deleteCourse };
