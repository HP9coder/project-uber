const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollNo: { type: String, required: true, unique: true },
  className: { type: String },
  email: { type: String },
  phone: { type: String },
  photoUrl: { type: String },
  faceDescriptor: {
    type: [Number],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
