const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
    {
        roomNumber: {
            type: String,
            required: [true, 'Room number is required'],
            unique: true,
            trim: true,
            maxlength: 20
        },
        floor: {
            type: Number,
            required: true,
            min: 0
        },
        type: {
            type: String,
            enum: ['Single', 'Double', 'Triple', 'dormitory'],
            required: true,
        },
        capacity: {
            type: Number,
            required: true,
            min: 1,
            max: 10
        },
        feePerMonth: {
            type: Number,
            required: true,
            min: 0
        },
        status: {
            type: String,
            enum: ['Available', 'Full', 'Maintenance'],
            default: 'Available'
        },
        amenities: [{
            type: String,
            trim: true,}],
            notes: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ''},
    },
    {
        timestamps: true
    }
);

//keeps 'status' in sync with current occupancy vs capacity. Call after any allocation change.
roomSchema.methods.refreshStatus = async function refreshStatus (){
    const User = mongoose.model('User');
    const occupantCount = await User.countDocuments({ room: this._id });
    if( this.status !== 'Maintenance'){
        this.status = occupantCount >= this.capacity ? 'Full' : 'Available';
    }
    await this.save();
    return occupantCount;
};

module.exports = mongoose.model('Room', roomSchema);