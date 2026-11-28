const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError, escapeRegex, requireFields } = require('../utils');

const router = express.Router();

// GET /api/students?search=jo  -> all students, optionally filtered by name or ID
router.get('/', async (req, res) => {
  const search = (req.query.search || '').toString().trim();
  const filter = search
    ? {
        $or: [
          { name: { $regex: escapeRegex(search), $options: 'i' } },
          { studentId: search },
        ],
      }
    : {};
  const students = await Student.find(filter).sort({ name: 1 }).lean();
  res.json(students);
});

// GET /api/students/:studentId
router.get('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: req.params.studentId }).lean();
  if (!student) throw new HttpError(404, 'Student not found');
  res.json(student);
});

// POST /api/students
router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, { name: 'Name', studentId: 'Student ID', phone: 'Phone', zip: 'ZIP code' });

  const studentId = String(body.studentId).trim();
  if (await Student.exists({ studentId })) {
    throw new HttpError(409, `A student with ID ${studentId} already exists`);
  }

  const student = await Student.create({
    studentId,
    name: String(body.name).trim(),
    phone: String(body.phone).trim(),
    zip: String(body.zip).trim(),
  });
  res.status(201).json({ message: 'Student added successfully', student });
});

// DELETE /api/students/:studentId  (also removes the student's enrollments)
router.delete('/:studentId', async (req, res) => {
  const student = await Student.findOneAndDelete({ studentId: req.params.studentId });
  if (!student) throw new HttpError(404, 'Student not found');

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  res.json({
    message: `Student deleted successfully (${deletedCount} enrollment(s) removed)`,
    student,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
