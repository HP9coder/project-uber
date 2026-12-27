const express = require('express');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route  POST /api/students   (register new student with face descriptor)
router.post('/', protect, async (req, res) => {
  try {
    const { name, rollNo, className, email, phone, photoUrl, faceDescriptor } = req.body;

    if (!faceDescriptor || faceDescriptor.length === 0) {
      return res.status(400).json({ message: 'Face descriptor is required. Please capture a clear photo.' });
    }

    const existing = await Student.findOne({ rollNo });
    if (existing) {
      return res.status(400).json({ message: 'Student with this roll number already exists' });
    }

    const student = await Student.create({
      name, rollNo, className, email, phone, photoUrl, faceDescriptor
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/students   (list all, with optional search query ?q=)
router.get('/', protect, async (req, res) => {
  try {
    const { q } = req.query;
    let filter = {};
    if (q) {
      filter = {
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { rollNo: { $regex: q, $options: 'i' } },
          { className: { $regex: q, $options: 'i' } }
        ]
      };
    }
    const students = await Student.find(filter).select('-faceDescriptor').sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/students/descriptors  (all students WITH face descriptors, used by frontend face matcher)
router.get('/descriptors', protect, async (req, res) => {
  try {
    const students = await Student.find().select('name rollNo className faceDescriptor');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/students/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('-faceDescriptor');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  PUT /api/students/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  DELETE /api/students/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Cascade delete: remove this student's attendance history too,
    // so no orphaned records remain pointing to a deleted student.
    await Attendance.deleteMany({ student: req.params.id });

    res.json({ message: 'Student and their attendance records removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
