const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Course ID must be 20 characters or fewer'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
