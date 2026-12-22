const FeePayment = require("../models/feePayment");


// @route POST /api/fees
// @access Admin - creates a fee due record for a student

const createFee = async (req, res, next) => {
    try {
        const { studentId, period, amount, dueDate } = req.body;

        if (!studentId || !period || amount === undefined || !dueDate) {
            return res.status(400).json({
                message: 'Student, period, amount and due date are all required'
            });
        }

        const fee = await FeePayment.create({
            student: studentId,
            period,
            amount,
            dueDate
        });

        res.status(201).json({ fee });
    } catch (err) {
        next(err);
    }
};

// @route GET /api/fees/mine
// @access Private (student)

const getMyFees = async (req, res, next) => {
    try {
        const fees = await FeePayment.find({
            student: req.user._id
        }).sort({ dueDate: -1 });

        res.json({ fees });
    } catch (err) {
        next(err);
    }
};

// @route GET /api/fees
// @access Admin

const getAllFees = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const filter = {};
        if (status) filter.status = status;

        const pageNum = Math.max(parseInt(page, 10) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

        const [fees, total] = await Promise.all([
            FeePayment.find(filter)
                .populate('student', 'name studentId email')
                .populate('room', 'roomNumber')
                .sort({ dueDate: -1 })
                .skip((pageNum - 1) * limitNum)
                .limit(limitNum),
            FeePayment.countDocuments(filter),
        ]);

        res.json({
            fees,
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

// @route PATCH /api/fees/:id/pay
// @access Admin - marks a fee as paid

const markFeePaid = async (req, res, next) => {
    try {
        const { method, receiptNumber } = req.body;

        const fee = await FeePayment.findById(req.params.id);

        if (!fee) {
            return res.status(404).json({
                message: 'Fee record not found'
            });
        }

        fee.status = 'paid';
        fee.paidOn = new Date();
        fee.method = method;

        if (receiptNumber) fee.receiptNumber = receiptNumber;

        await fee.save();

        res.json({ fee });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    createFee,
    getMyFees,
    getAllFees,
    markFeePaid
};
