const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

async function enroll(req, res, next) {
  try {
    const courseId = req.params.courseId || req.body.courseId;
    if (!courseId) return res.status(400).json({ message: 'A course is required.' });
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    const enrollment = await Enrollment.findOneAndUpdate(
      { student: req.user.id, course: courseId },
      { $setOnInsert: { student: req.user.id, course: courseId, progress: 0 } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (!course.enrolledStudents.some((id) => id.toString() === req.user.id)) {
      course.enrolledStudents.push(req.user.id);
      await course.save();
    }
    res.status(200).json({ message: 'You are enrolled.', enrollment });
  } catch (error) {
    if (error.code === 11000) return res.status(200).json({ message: 'You are already enrolled.' });
    next(error);
  }
}

async function myCourses(req, res, next) {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate({ path: 'course', populate: { path: 'instructor', select: 'name' } })
      .sort({ updatedAt: -1 });
    res.json(enrollments.filter((item) => item.course));
  } catch (error) {
    next(error);
  }
}

async function updateProgress(req, res, next) {
  try {
    const progress = Number(req.body.progress);
    if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
      return res.status(400).json({ message: 'Progress must be a number from 0 to 100.' });
    }
    const enrollment = await Enrollment.findOneAndUpdate(
      { _id: req.params.id, student: req.user.id },
      { progress },
      { new: true }
    );
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found.' });
    res.json(enrollment);
  } catch (error) {
    next(error);
  }
}

module.exports = { enroll, myCourses, updateProgress };
