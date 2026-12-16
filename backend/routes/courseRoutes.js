const express = require('express');
const {
  listCourses, getCourse, createCourse, updateCourse, deleteCourse, enroll, myCourses
} = require('../controllers/courseController');
const { protect, instructorOnly, allowRoles } = require('../middleware/auth');

const router = express.Router();
router.get('/', listCourses);
router.get('/mine', protect, myCourses);
router.get('/:id', getCourse);
router.post('/', protect, instructorOnly, createCourse);
router.put('/:id', protect, instructorOnly, updateCourse);
router.delete('/:id', protect, instructorOnly, deleteCourse);
router.post('/:id/enroll', protect, allowRoles('student'), enroll);

module.exports = router;