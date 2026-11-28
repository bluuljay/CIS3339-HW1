const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, requireFields } = require('../utils');

const router = express.Router();

// GET /api/courses
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 }).lean();
  res.json(courses);
});

// POST /api/courses
router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, { courseId: 'Course ID', name: 'Course name' });

  const courseId = String(body.courseId).trim().toUpperCase();
  if (await Course.exists({ courseId })) {
    throw new HttpError(409, `A course with ID ${courseId} already exists`);
  }

  const course = await Course.create({ courseId, name: String(body.name).trim() });
  res.status(201).json({ message: 'Course added successfully', course });
});

// DELETE /api/courses/:courseId  (also removes the course's enrollments)
router.delete('/:courseId', async (req, res) => {
  const courseId = req.params.courseId.trim().toUpperCase();
  const course = await Course.findOneAndDelete({ courseId });
  if (!course) throw new HttpError(404, 'Course not found');

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  res.json({
    message: `Course deleted successfully (${deletedCount} enrollment(s) removed)`,
    course,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
