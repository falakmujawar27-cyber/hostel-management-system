
const express = require('express');

const { getStats, getStudents } = require('../controllers/adminController');
const { authorize, protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/students', getStudents);

module.exports = router;
