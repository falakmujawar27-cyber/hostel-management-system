const express = require('express');

const {
    createLeaveRequest,
    getMyLeaveRequests,
    getAllLeaveRequests,
    reviewLeaveRequest
} = require('../controllers/leaveController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', createLeaveRequest);
router.get('/mine', getMyLeaveRequests);
router.get('/', authorize('admin'), getAllLeaveRequests);
router.patch('/:id/review', authorize('admin'), reviewLeaveRequest);

module.exports = router;