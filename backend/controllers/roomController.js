const Room = require('../models/room');
const User = require('../models/User');

//@route POST /api/rooms
//@access Admin
const createRoom = async (req, res, next) => {
    try {
        const { roomNumber, floor, type, capacity, feePerMonth, amenities, notes } = req.body;
        if (!roomNumber || floor === undefined || !type || capacity === undefined || feePerMonth === undefined) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        const room = await Room.create({ roomNumber, floor, type, capacity, feePerMonth, amenities, notes });
        res.status(201).json(room);
    } catch (error) {
        next(error);
    }
};

//@route GET /api/rooms
//@access Private
const getRooms = async (req, res, next) => {
    try {
        const { status,type} = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (type) filter.type = type;
        const rooms = await Room.find(filter).sort({ roomNumber: 1 });

        //attach live occupancy count to each room
        const roomsWithOccupancy = await Promise.all(rooms.map(async (room) => {
            const occupants = await User.find({ room: room._id }).select('name studentId');
            return { ...room.toObject(), occupants, occupantCount: occupants.length };
        }));
        res.json({ rooms: roomsWithOccupancy });
    } catch (error) {
        next(error);
    }
}


//@route GET /api/rooms/:id
//@access Private
const getRoomById = async (req, res, next) => {
    try {
        const room = await Room.findById(req.params.id);
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }
        const occupants = await User.find({ room: room._id }).select('name studentID email phone');
        res.json({ room: { ...room.toObject(), occupants, occupantCount: occupants.length } });
    } catch (error) {
        next(error);
    }
};

//@route PUT /api/rooms/:id
//@access Admin
const updateRoom = async (req, res, next) => {
    try {
        const room = await Room.findById(req.params.id);
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }
       const fields = ['roomNumber', 'floor', 'type', 'capacity', 'feePerMonth', 'amenities', 'notes' , 'status'];
        fields.forEach((f) => {
            if (req.body[f] !== undefined) room[f] = req.body[f];
        });
        await room.save();
        res.json(room);
    } catch (error) {
        next(error);
    }
};

// @route DELETE /api/rooms/:id
// @access Admin

const deleteRoom = async (req, res, next) => {
    try {
        const occupantCount = await User.countDocuments({ room: req.params.id });
        if (occupantCount > 0) {
            return res.status(400).json({ message: 'Cannot delete : ${occupantCount} student(s) currently assigned to this room' });

        }
        const room = await Room.findByIdAndDelete(req.params.id);
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }
        res.json({ message: 'Room deleted successfully' });
    } catch (error) {
        next(error);
    }
};

//@route POST /api/rooms/:id/allocate
// @access Admin (student alloactes self) or Admin (allocates any student via studentId in body)
const allocateRoom = async (req, res, next) => {
    try {
        const room = await Room.findById(req.params.id);
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }
        const targetUserId = req.user.role === 'admin' && req.body.studentId ? req.body.studentId : req.user.id;

        const student = await User.findById(targetUserId);
        if (!student || student.role !== 'Student') {
            return res.status(404).json({ message: 'Target User must be a student account' });
        }
        if (student.room && student.room.toString() === room._id.toString()) {
            return res.status(400).json({ message: 'Student is already allocated to this room' });
        }   
        const occupantCount = await User.countDocuments({ room: room._id });
        if (occupantCount >= room.capacity) {
            return res.status(400).json({ message: 'Room is already full' });
        }
        if(room.status === 'Maintenance'){
            return res.status(400).json({ message: 'Room is under maintenance and cannot be allocated' });
        }

        const previousRoomId = student.room;
        student.room = room._id;
        await student.save();

        await room.refreshStatus();
        if(previousRoomId){
            const previousRoom = await Room.findById(previousRoomId);
            if(previousRoom) await previousRoom.refreshStatus();
        } 
            res.json({ message: 'Student allocated to room successfully', room, student: student.toSafeObject() });
        } catch (error) {
        next(error);
    }
};

//@route POST /api/rooms/vacate
// @access Private (student vacates itself) or Admin (vacates any student via studentid in body)
const vacateRoom = async(req, res, next) => {
    try {
        const targetUserId = req.user.role === 'admin' && req.body.studentId
            ? req.body.studentId
            : req.user._id;
        const student = await User.findById(targetUserId);

        if (!student || !student.room) {
            return res.status(400).json({ message: 'This student is not currently assigned to a room' });
        }

        const roomId = student.room;
        student.room = null;
        await student.save();

        const room = await Room.findById(roomId);
        if (room) await room.refreshStatus();

        res.json({ message: 'Room vacated successfully', student: student.toSafeObject() });
    } catch (err) {
        next(err);
    }
};

module.exports = { createRoom, getRooms, getRoomById, updateRoom, deleteRoom, allocateRoom, vacateRoom };



