const Complaint = require('../models/Complaint');

// @route POST /api/complaints
// @route Private (student)
const createComplaint = async(req,res,next) => {
  try{
    const { category, description, priority } = req.body;
    if(!description) return res.status(400).json({ message: 'A description is required '});

    const complaint = await Complaint.create({
        student: req.user._id,
        room: req.user.room,
        category,
        description,
        priority,
        });
        
        res.status(201).json({ complaint });
    } catch(err){
        next(err);

  }
};

// @route GET /api/complaints/mine
// @acces Private(student)
const getMyComplaints = async (req, res, next) => {
  try{
    const complaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1})
    res.json({ complaints });
  } catch(err){
    next(err);
  }

};

// @route GET /api/complaints
// @access Admin
const getAllComplaints = async(req, res, next) => {
    try{
        const { status, category, page = 1, limit = 10} = req.query;
        const filter = {};
        if(status) filter.status = status;
        if(category) filter.category = category;
        
        const pageNum = Math.max(parseInt(page, 10) || 1,1);
        const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

        const [complaints, total] = await Promise.all([
            Complaint.find(filter)
            .populate('student', 'name studentId email phone' )
            .populate('room', 'roomNumber')
            .sort({ createdAt: -1})
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum),
            Complaint.countDocuments(filter),
        ]);

        res.json({
            complaints,
            pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total/ limitNum) || 1 },

        });
        } catch(err){
            next(err);
        }
};

// @route PATCH /api/complaints/:id
// @route Admin
const updateComplaint = async(req, res,next) => {
    try{
        const { status, priority, adminRemarks } = req.body;
        const complaint = await Complaint.findById(req.params.id);
        if(!complaint) return res.status(404).json({ message: "Complaint Not Found" });

        if(status) complaint.status = status;
        if (priority) complaint.priority = priority;
        if (adminRemarks !== undefined) complaint.adminRemarks = adminRemarks;

        await complaint.save();
        res.json({ complaint });

    } catch(err){
        next(err);
    }
};

module.exports = { createComplaint, getMyComplaints, getAllComplaints, updateComplaint };
 