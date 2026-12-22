const express = require('express');

const {
    createRoom,
    getRooms,
    getRoomById,
    updateRoom,
    deleteRoom,
    allocateRoom,
    vacateRoom,

} = require('../controllers/roomController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', authorize('admin'), createRoom);
router.get('/', getRooms);
router.get('/:id', getRoomById);
router.put('/:id', authorize('admin'), updateRoom);
router.delete('/:id', authorize('admin'), deleteRoom);

router.post('/:id/allocate', allocateRoom);
router.post('/vacate', vacateRoom);

module.exports = router;