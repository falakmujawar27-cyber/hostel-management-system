
const User = require('../models/User');
const Room = require('../models/room');
const Complaint = require('../models/Complaint');
const LeaveRequest = require('../models/LeaveRequest');
const FeePayment = require('../models/feePayment');

// @route GET /api/stats
// @access Admin
const getStats = async (req, res, next) => {
    try {
        const [
            studentCount,
            roomCount,
            occupiedRoomCount,
            complaintStatusCounts,
            leaveStatusCounts,
            feeStatusCounts
        ] = await Promise.all([
            User.countDocuments({ role: { $in: ['Student', 'student'] } }),
            Room.countDocuments(),
            User.distinct('room', { room: { $ne: null } }).then((rooms) => rooms.length),
            Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            LeaveRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            FeePayment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$amount' } } }])
        ]);

        res.json({
            studentCount,
            roomCount,
            occupiedRoomCount,
            vacantRoomCount: roomCount - occupiedRoomCount,
            complaintsByStatus: complaintStatusCounts.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
            leavesByStatus: leaveStatusCounts.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
            feesByStatus: feeStatusCounts.reduce((acc, s) => ({ ...acc, [s._id]: { count: s.count, total: s.total } }), {})
        });
    } catch (err) {
        next(err);
    }
};

// @route GET /api/students
// @access Admin - lightweight list for pickers (room allocation, fee creation)

const getStudents = async (req, res, next) => {
    try {
        const students = await User.find({ role: { $in: ['Student', 'student'] } })
            .select('name email studentId room')
            .populate('room', 'roomNumber')
            .sort({ name: 1 });

        res.json({ students });
    } catch (err) {
        next(err);
    }
};

module.exports = { getStats, getStudents };
