const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (id) => 
    jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });


    // @route  POST /api/auth/register
    // @access Public

const register = async (req, res, next) => {
    try {
        const { name, email, password, phone, studentId, course, guardianPhone } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide name, email and password' });
        }

        const existing =  await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(400).json({ message: 'User already exists' });
        }

    //First registered user will be admin, rest will be student.
    const userCount = await User.countDocuments();
    const role = userCount === 0 ? 'admin' : 'Student';

        const user = await User.create({
            name,
            email,
            password,
            role,
            phone,
            studentId: role === 'Student' ? studentId : undefined,
            course: role === 'Student' ? course : undefined,
            guardianPhone: role === 'Student' ? guardianPhone : undefined,
        });
    
        const token = signToken(user._id);
        res.status(201).json({ token, user: user.toSafeObject() });
    } catch (error) {
       next(error);
    }
};

// @route  POST /api/auth/login
// @access Public
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
       if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }
        
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        if(!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = signToken(user._id);
        res.json({ token, user: user.toSafeObject() });
    } catch (error) {
        next(error);
    }   
};

//  @route  GET /api/auth/me
//  @access Private
const getMe = async (req, res, next) => {
    try {
        const user = await req.user.populate('room');
        res.json({ user: { ...user.toSafeObject(), room: user.room } });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getMe
};