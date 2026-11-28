const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, requireFields } = require('../utils');

const router = express.Router();

function toDto(enrollment) {
  return {
    _id: enrollment._id,
    student: enrollment.student,
    course: enrollment.course,
    createdAt: enrollment.createdAt,
  };
}

// GET /api/enrollments?courseId=CIS 3339  -> roster for a course (or all enrollments)
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.courseId) {
    const course = await Course.findOne({
      courseId: req.query.courseId.toString().trim().toUpperCase(),
    }).lean();
    if (!course) throw new HttpError(404, 'Course not found');
    filter.course = course._id;
  }

  const enrollments = await Enrollment.find(filter)
    .populate('student')
    .populate('course')
    .lean();

  // Skip any orphaned records defensively and sort by student name
  const result = enrollments
    .filter((e) => e.student && e.course)
    .sort((a, b) => a.student.name.localeCompare(b.student.name))
    .map(toDto);
  res.json(result);
});

// POST /api/enrollments { studentId, courseId }
router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, { studentId: 'Student', courseId: 'Course' });

  const student = await Student.findOne({ studentId: String(body.studentId).trim() });
  if (!student) throw new HttpError(404, 'Selected student does not exist');

  const course = await Course.findOne({ courseId: String(body.courseId).trim().toUpperCase() });
  if (!course) throw new HttpError(404, 'Selected course does not exist');

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}`);
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId}`,
    enrollment: toDto({ ...enrollment.toObject(), student, course }),
  });
});

// DELETE /api/enrollments/:id  -> drop a single enrollment
router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(400, 'Invalid enrollment ID');
  }
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found');
  res.json({ message: 'Enrollment removed' });
});

module.exports = router;
