const express = require('express');
const { protect, allowRoles } = require('../middleware/auth');
const { enroll, myCourses, updateProgress } = require('../controllers/enrollmentController');

const router = express.Router();
router.post('/enroll', protect, allowRoles('student'), enroll);
router.post('/enroll/:courseId', protect, allowRoles('student'), enroll);
router.get('/my-courses', protect, allowRoles('student'), myCourses);
router.patch('/:id/progress', protect, allowRoles('student'), updateProgress);

module.exports = router;
