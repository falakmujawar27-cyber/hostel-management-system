
const express = require('express');

const { protect, authorize } = require('../middleware/auth');

const {
    getAllFees,
    getMyFees,
    markFeePaid,
    createFee
} = require('../controllers/feesController');

const router = express.Router();

router.use(protect);

router.get('/mine', getMyFees);
router.get('/', authorize('admin'), getAllFees);
router.post('/', authorize('admin'), createFee);
router.patch('/:id/pay', authorize('admin'), markFeePaid);

module.exports = router;
