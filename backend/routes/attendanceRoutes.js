const express = require('express');
const ExcelJS = require('exceljs');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Removes attendance records whose linked student no longer exists
// (e.g. left over from before cascade-delete was added), and returns
// only the clean, valid records.
const purgeOrphans = async (records) => {
  const orphanIds = records.filter((r) => !r.student).map((r) => r._id);
  if (orphanIds.length > 0) {
    await Attendance.deleteMany({ _id: { $in: orphanIds } });
  }
  return records.filter((r) => r.student);
};

// @route  POST /api/attendance/mark
// @desc   Mark attendance for a recognized student (called after face match on frontend)
router.post('/mark', protect, async (req, res) => {
  try {
    const { studentId } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const now = new Date();
    const date = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const time = now.toTimeString().split(' ')[0]; // HH:mm:ss

    const already = await Attendance.findOne({ student: studentId, date });
    if (already) {
      return res.status(200).json({ message: `Attendance already marked for ${student.name} today`, alreadyMarked: true, record: already });
    }

    const record = await Attendance.create({ student: studentId, date, time, status: 'Present' });
    res.status(201).json({ message: `Attendance marked for ${student.name}`, alreadyMarked: false, record });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/attendance?date=YYYY-MM-DD
router.get('/', protect, async (req, res) => {
  try {
    const { date } = req.query;
    const filter = date ? { date } : {};
    const records = await Attendance.find(filter).populate('student', 'name rollNo className').sort({ time: -1 });
    const clean = await purgeOrphans(records);
    res.json(clean);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/attendance/monthly?month=07&year=2026
router.get('/monthly', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const prefix = `${year}-${month.padStart(2, '0')}`;
    const records = await Attendance.find({ date: { $regex: `^${prefix}` } })
      .populate('student', 'name rollNo className')
      .sort({ date: 1 });
    const clean = await purgeOrphans(records);
    res.json(clean);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/attendance/student/:studentId
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const records = await Attendance.find({ student: req.params.studentId }).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route  GET /api/attendance/export/excel?date=YYYY-MM-DD
router.get('/export/excel', protect, async (req, res) => {
  try {
    const { date } = req.query;
    const filter = date ? { date } : {};
    const rawRecords = await Attendance.find(filter).populate('student', 'name rollNo className').sort({ date: 1 });
    const records = await purgeOrphans(rawRecords);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Attendance');
    sheet.columns = [
      { header: 'Roll No', key: 'rollNo', width: 15 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Class', key: 'className', width: 15 },
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Time', key: 'time', width: 15 },
      { header: 'Status', key: 'status', width: 12 }
    ];

    records.forEach(r => {
      sheet.addRow({
        rollNo: r.student?.rollNo || '',
        name: r.student?.name || '',
        className: r.student?.className || '',
        date: r.date,
        time: r.time,
        status: r.status
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=attendance_${date || 'all'}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
