const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      match: [/^\d+$/, 'Student ID must contain only digits'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[0-9()+\-.\s]{7,20}$/, 'Phone number format is invalid'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true,
      match: [/^\d{5}(-\d{4})?$/, 'ZIP code must be 5 digits (or ZIP+4)'],
    },
  },
  { timestamps: true }
);

// Text-friendly index for name searches
studentSchema.index({ name: 1 });

module.exports = mongoose.model('Student', studentSchema);
