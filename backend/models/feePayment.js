
const mongoose = require('mongoose');

const feePaymentSchema = new mongoose.Schema(
    {
        student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
        period: { type: String, required: [true, 'Billing period is required'], trim: true, maxlength: 40 }, // e.g. "january2026"
        amount: { type: Number, required: [true, 'Amount is required'], min: 0 },
        dueDate: { type: Date, required: [true, 'Due date is required'] },
        status: {
            type: String,
            enum: ['pending', 'paid', 'overdue'],
            default: 'pending',
        },
        paidOn: { type: Date },
        method: { type: String, enum: ['cash', 'card', 'bank-transfer', 'upi', 'other'], default: 'other' },
        receiptNumber: { type: String, trim: true, maxlength: 60 },
    },
    { timestamps: true }
);

feePaymentSchema.index({ student: 1, status: 1 });

module.exports = mongoose.model('FeePayment', feePaymentSchema);
