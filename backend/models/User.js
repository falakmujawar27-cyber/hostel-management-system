const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'], trim: true, maxlength: 80
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address.'],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 6, select: false
        },
        role: {
            type: String,
            enum: ['admin', 'Student'],
            default: 'Student'
        },
        phone: {
            type: String,
            trim: true,
            maxlength: 20
        },

        //STudent specific fields
        studentId: {
            type: String,
            trim: true,
            maxlength: 40},
        course: {
            type: String,
            trim: true,
            maxlength: 100},
        guardianPhone: {
            type: String,
            trim: true,
            maxlength: 20},
        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Room',
            default: null
        },
    },
    {
        timestamps: true
    }
);

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword =  function (candidate) {
    return bcrypt.compare(candidate, this.password);
};
userSchema.methods.toSafeObject = function toSafeObject() {
    return {
        id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        phone: this.phone,
        studentId: this.studentId,
        course: this.course,
        guardianPhone: this.guardianPhone,
        room: this.room,
        createdAt: this.createdAt,
    };
};

module.exports = mongoose.model('User', userSchema)