require("dotenv").config();
const express = require("express");
const cors = require('cors');
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const roomRoutes = require('./routes/roomRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const feeRoutes = require('./routes/feeRoutes');
const adminRoutes = require('./routes/adminRoutes');


const { notFound, errorHandler } = require("./middleware/errorHandler");



connectDB();
const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',');

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok',timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler)

const PORT = process.env.PORT || 5100;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));