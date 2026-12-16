const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const courseFields = ['title', 'description', 'category', 'price', 'image', 'duration', 'lessons'];

function pickCourseFields(body) {
  return Object.fromEntries(courseFields
    .filter((field) => body[field] !== undefined)
    .map((field) => [field, body[field]]));
}

async function listCourses(req, res, next) {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
    if (req.query.search) filter.$text = { $search: req.query.search };
    const courses = await Course.find(filter)
      .populate('instructor', 'name')
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    next(error);
  }
}

async function getCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id).populate('instructor', 'name');
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    res.json(course);
  } catch (error) {
    next(error);
  }
}

async function createCourse(req, res, next) {
  try {
    const course = await Course.create({ ...pickCourseFields(req.body), instructor: req.user.id });
    res.status(201).json(await course.populate('instructor', 'name'));
  } catch (error) {
    next(error);
  }
}

async function updateCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own courses.' });
    }
    Object.assign(course, pickCourseFields(req.body));
    await course.save();
    res.json(await course.populate('instructor', 'name'));
  } catch (error) {
    next(error);
  }
}

async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only remove your own courses.' });
    }
    await course.deleteOne();
    res.json({ message: 'Course removed.' });
  } catch (error) {
    next(error);
  }
}

async function enroll(req, res, next) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    await Enrollment.findOneAndUpdate(
      { student: req.user.id, course: course.id },
      { $setOnInsert: { student: req.user.id, course: course.id, progress: 0 } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    if (!course.enrolledStudents.some((id) => id.toString() === req.user.id)) {
      course.enrolledStudents.push(req.user.id);
      await course.save();
    }
    res.json({ message: 'You are enrolled.', courseId: course.id });
  } catch (error) {
    if (error.code === 11000) return res.json({ message: 'You are already enrolled.', courseId: req.params.id });
    next(error);
  }
}

async function myCourses(req, res, next) {
  try {
    if (req.user.role === 'instructor') {
      const courses = await Course.find({ instructor: req.user.id }).populate('instructor', 'name').sort({ updatedAt: -1 });
      return res.json(courses);
    }
    if (req.user.role === 'student') {
      const enrollments = await Enrollment.find({ student: req.user.id })
        .populate({ path: 'course', populate: { path: 'instructor', select: 'name' } })
        .sort({ updatedAt: -1 });
      return res.json(enrollments.filter((item) => item.course).map((item) => ({
        ...item.course.toObject(),
        enrollmentId: item.id,
        progress: item.progress
      })));
    }
    const courses = await Course.find().populate('instructor', 'name').sort({ updatedAt: -1 });
    res.json(courses);
  } catch (error) {
    next(error);
  }
}

module.exports = { listCourses, getCourse, createCourse, updateCourse, deleteCourse, enroll, myCourses };