import Attendance from '../models/Attendance.js';
import User from '../models/User.js';

// @desc    Log/Update attendance for a student or batch of students
// @route   POST /api/attendance
// @access  Private/Admin
export const logAttendance = async (req, res) => {
  const { records, date } = req.body; // records: Array of { studentId, status }

  if (!records || !Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ success: false, message: 'Invalid or empty records provided' });
  }

  const queryDate = date || new Date().toISOString().split('T')[0];

  try {
    const updatedRecords = [];

    for (const record of records) {
      const { studentId, status } = record;
      const student = await User.findById(studentId);
      
      if (student) {
        // Check if attendance already logged for this date and student
        const existingRecord = await Attendance.findOne({ studentId, date: queryDate });
        
        if (existingRecord) {
          // Update status
          const updated = await Attendance.findByIdAndUpdate(existingRecord._id, { status }, { new: true });
          updatedRecords.push(updated);
        } else {
          // Create new record
          const created = await Attendance.create({
            studentId,
            studentName: student.name,
            date: queryDate,
            status
          });
          updatedRecords.push(created);
        }
      }
    }

    res.json({
      success: true,
      message: `Successfully logged attendance for ${updatedRecords.length} students for ${queryDate}`,
      data: updatedRecords
    });
  } catch (error) {
    console.error('Log attendance error:', error);
    res.status(500).json({ success: false, message: 'Server error logging attendance', error: error.message });
  }
};

// @desc    Get attendance register by date
// @route   GET /api/attendance/date/:date
// @access  Private/Admin
export const getAttendanceByDate = async (req, res) => {
  const { date } = req.params; // Format YYYY-MM-DD

  try {
    const logs = await Attendance.find({ date });
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching attendance logs' });
  }
};

// @desc    Get student's own attendance
// @route   GET /api/attendance/my
// @access  Private/Student
export const getStudentAttendance = async (req, res) => {
  try {
    const logs = await Attendance.find({ studentId: req.user._id });
    
    // Calculate statistics
    const total = logs.length;
    const present = logs.filter(log => log.status === 'present').length;
    const absent = logs.filter(log => log.status === 'absent').length;
    const late = logs.filter(log => log.status === 'late').length;

    const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 100;

    res.json({
      success: true,
      stats: {
        total,
        present,
        absent,
        late,
        rate
      },
      data: logs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching your attendance' });
  }
};

// @desc    Get all students with room allocations and their attendance for a specific date
// @route   GET /api/attendance/sheet/:date
// @access  Private/Admin
export const getAttendanceSheet = async (req, res) => {
  const { date } = req.params;

  try {
    const students = await User.find({ role: 'student', status: 'active' });
    const attendanceLogs = await Attendance.find({ date });

    const sheet = students.map(student => {
      const log = attendanceLogs.find(l => l.studentId === student._id);
      return {
        studentId: student._id,
        name: student.name,
        regNo: student.regNo,
        roomAllocated: student.roomAllocated,
        status: log ? log.status : 'present' // default to present if not logged
      };
    });

    res.json({ success: true, data: sheet });
  } catch (error) {
    console.error('Get attendance sheet error:', error);
    res.status(500).json({ success: false, message: 'Server error generating sheet' });
  }
};
