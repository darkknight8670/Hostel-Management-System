import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';

// @desc    Get all complaints
// @route   GET /api/complaints
// @access  Private/Admin
export const getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({});
    res.json({ success: true, data: complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching complaints' });
  }
};

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private/Student
export const createComplaint = async (req, res) => {
  const { title, category, description } = req.body;

  try {
    const complaint = await Complaint.create({
      studentId: req.user._id,
      studentName: req.user.name,
      title,
      category,
      description,
      status: 'pending',
      adminComment: ''
    });

    // Create a notification for admins
    await Notification.create({
      userId: null, // Broadcast to admin
      title: 'New Complaint Submitted',
      message: `Student ${req.user.name} filed a complaint: "${title}" under category "${category}"`,
      readBy: []
    });

    res.status(201).json({ success: true, data: complaint });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error creating complaint', error: error.message });
  }
};

// @desc    Update complaint status & comment
// @route   PUT /api/complaints/:id
// @access  Private/Admin
export const updateComplaintStatus = async (req, res) => {
  const { id } = req.params;
  const { status, adminComment } = req.body;

  try {
    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(id, {
      status,
      adminComment: adminComment || complaint.adminComment
    }, { new: true });

    // Send targeted notification to the student about their complaint update!
    await Notification.create({
      userId: complaint.studentId, // Direct message to student
      title: `Complaint Status Updated: ${status.toUpperCase()}`,
      message: `Your complaint "${complaint.title}" has been updated to "${status}". Admin comment: "${adminComment || 'No comments'}"`,
      readBy: []
    });

    res.json({ success: true, data: updatedComplaint });
  } catch (error) {
    console.error('Update complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error updating complaint' });
  }
};

// @desc    Get student's own complaints
// @route   GET /api/complaints/my
// @access  Private/Student
export const getStudentComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ studentId: req.user._id });
    res.json({ success: true, data: complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching your complaints' });
  }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private
export const deleteComplaint = async (req, res) => {
  const { id } = req.params;

  try {
    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Allow student to delete their own, or admin to delete any
    if (req.user.role !== 'admin' && complaint.studentId !== req.user._id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this complaint' });
    }

    await Complaint.findByIdAndDelete(id);
    res.json({ success: true, message: 'Complaint ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting complaint' });
  }
};
