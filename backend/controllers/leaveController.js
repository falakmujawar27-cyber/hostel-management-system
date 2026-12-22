
const LeaveRequest = require('../models/LeaveRequest');

// @route POST /api/leaves
// @access Private (student)
const createLeaveRequest = async (req, res, next) => {
    try {
        const { fromDate, toDate, destination, reason } = req.body;

        if (!fromDate || !toDate || !destination || !reason) {
            return res.status(400).json({
                message: 'From date, to date, destination and reason are all required'
            });
        }

        const leave = await LeaveRequest.create({
            student: req.user._id,
            fromDate,
            toDate,
            destination,
            reason
        });

        res.status(201).json({ leave });
    } catch (err) {
        next(err);
    }
};

// @route GET /api/leaves/mine
// @access Private (student)
const getMyLeaveRequests = async (req, res, next) => {
    try {
        const leaves = await LeaveRequest.find({
            student: req.user._id
        }).sort({ createdAt: -1 });

        res.json({ leaves });
    } catch (err) {
        next(err);
    }
};

// @route GET /api/leaves
// @access Admin
const getAllLeaveRequests = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const filter = {};
        if (status) filter.status = status;

        const pageNum = Math.max(parseInt(page, 10) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

        const [leaves, total] = await Promise.all([
            LeaveRequest.find(filter)
                .populate('student', 'name studentId email phone')
                .populate('reviewedBy', 'name')
                .sort({ createdAt: -1 })
                .skip((pageNum - 1) * limitNum)
                .limit(limitNum),
            LeaveRequest.countDocuments(filter),
        ]);

        res.json({
            leaves,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum) || 1
            }
        });
    } catch (err) {
        next(err);
    }
};

// @route PATCH /api/leaves/:id/review
// @access Admin
const reviewLeaveRequest = async (req, res, next) => {
    try {
        const { status, adminRemarks } = req.body;
        const validStatuses = ['pending', 'approved', 'rejected'];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid status value'
            });
        }

        const leave = await LeaveRequest.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                message: 'Leave Request Not Found'
            });
        }

        if (status) leave.status = status;
        if (adminRemarks !== undefined) leave.adminRemarks = adminRemarks;

        leave.reviewedBy = req.user._id;

        await leave.save();
        await leave.populate('reviewedBy', 'name');

        res.json({ leave });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    createLeaveRequest,
    getMyLeaveRequests,
    getAllLeaveRequests,
    reviewLeaveRequest
};
