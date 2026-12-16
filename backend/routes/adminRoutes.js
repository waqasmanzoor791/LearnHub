const express = require('express');
const { protect, allowRoles } = require('../middleware/auth');
const { analytics, listUsers, updateUser, deleteUser, listCourses, deleteCourse } = require('../controllers/adminController');

const router = express.Router();
router.use(protect, allowRoles('admin'));
router.get('/analytics', analytics);
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/courses', listCourses);
router.delete('/courses/:id', deleteCourse);

module.exports = router;
