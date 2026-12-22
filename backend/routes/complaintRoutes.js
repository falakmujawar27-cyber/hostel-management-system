const express = require("express");

const { protect, authorize } = require("../middleware/auth");
const {
    createComplaint,
    getMyComplaints,
    getAllComplaints,
    updateComplaint
} = require("../controllers/complaintController");

const router = express.Router();

router.use(protect);

router.post("/", createComplaint);
router.get("/mine", getMyComplaints);
router.get("/", authorize("admin"), getAllComplaints);
router.patch("/:id", authorize("admin"), updateComplaint);

module.exports = router;