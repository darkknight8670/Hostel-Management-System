import Fee from '../models/Fee.js';
import User from '../models/User.js';

// @desc    Get all fees
// @route   GET /api/fees
// @access  Private/Admin
export const getFees = async (req, res) => {
  try {
    const fees = await Fee.find({});
    res.json({ success: true, data: fees });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching fee invoices' });
  }
};

// @desc    Create a new fee invoice
// @route   POST /api/fees
// @access  Private/Admin
export const createFee = async (req, res) => {
  const { studentId, amount, billingMonth, dueDate } = req.body;

  try {
    // If studentId is "ALL", generate invoice for all active students! (Batch invoicing)
    if (studentId === 'ALL') {
      const students = await User.find({ role: 'student', status: 'active' });
      if (students.length === 0) {
        return res.status(400).json({ success: false, message: 'No active students found to bill' });
      }

      const createdFees = [];
      for (const student of students) {
        // Avoid duplicate bills for the same month/student
        const exists = await Fee.findOne({ studentId: student._id, billingMonth });
        if (!exists) {
          const fee = await Fee.create({
            studentId: student._id,
            studentName: student.name,
            amount: Number(amount),
            billingMonth,
            dueDate,
            status: 'pending'
          });
          createdFees.push(fee);
        }
      }

      return res.status(201).json({
        success: true,
        message: `Successfully generated ${createdFees.length} invoices for all active students`,
        data: createdFees
      });
    }

    // Individual billing
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const feeExists = await Fee.findOne({ studentId, billingMonth });
    if (feeExists) {
      return res.status(400).json({ success: false, message: `An invoice already exists for this student for ${billingMonth}` });
    }

    const fee = await Fee.create({
      studentId,
      studentName: student.name,
      amount: Number(amount),
      billingMonth,
      dueDate,
      status: 'pending'
    });

    res.status(201).json({ success: true, data: fee });
  } catch (error) {
    console.error('Create fee error:', error);
    res.status(500).json({ success: false, message: 'Server error creating invoice', error: error.message });
  }
};

// @desc    Pay a fee invoice
// @route   POST /api/fees/pay
// @access  Private/Student
export const payFee = async (req, res) => {
  const { feeId, paymentMethod, cardDetails, upiDetails } = req.body;

  try {
    const fee = await Fee.findById(feeId);
    if (!fee) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    if (fee.status === 'paid') {
      return res.status(400).json({ success: false, message: 'This invoice is already paid' });
    }

    // Generate a mock secure transaction ID
    const transactionId = 'TXN' + Math.random().toString().substring(2, 10).toUpperCase();

    // Mark as paid
    const updatedFee = await Fee.findByIdAndUpdate(feeId, {
      status: 'paid',
      transactionId,
      paymentDate: new Date().toISOString(),
      paymentMethod: paymentMethod || 'Mock Gateway'
    }, { new: true });

    res.json({
      success: true,
      message: 'Payment mock processed successfully!',
      data: updatedFee
    });
  } catch (error) {
    console.error('Pay fee error:', error);
    res.status(500).json({ success: false, message: 'Server error processing payment' });
  }
};

// @desc    Get student's own fees
// @route   GET /api/fees/my
// @access  Private/Student
export const getStudentFees = async (req, res) => {
  try {
    const fees = await Fee.find({ studentId: req.user._id });
    res.json({ success: true, data: fees });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching your bills' });
  }
};

// @desc    Delete fee invoice
// @route   DELETE /api/fees/:id
// @access  Private/Admin
export const deleteFee = async (req, res) => {
  const { id } = req.params;

  try {
    const fee = await Fee.findById(id);
    if (!fee) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    await Fee.findByIdAndDelete(id);
    res.json({ success: true, message: 'Fee invoice deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting invoice' });
  }
};
