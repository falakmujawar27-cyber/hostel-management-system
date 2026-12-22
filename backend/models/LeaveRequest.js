const mongoose = require("mongoose");

const leaveRequestSchema = new mongoose.Schema(
    {
        student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        fromDate: { type: Date, required: [true, 'Start date is required'] },
        toDate: { type: Date, required: [true, 'End date is required'] },
        destination: { type: String, required: [true, 'Destination is required'], trim: true, maxlength: 200 },
        reason: { type: String, required: [true, 'Reason is required'], trim: true, maxlength: 1000 },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        adminRemarks: { type: String, trim: true, maxlength: 500, default: '' },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
);

leaveRequestSchema.index({ status: 1, createdAt: -1 });


module.exports = mongoose.model('LeaveRequest', leaveRequestSchema);