require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const path = require('path');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;
const connectDB = require('./config/db');
app.use(cors());
app.use(express.json());
const distPath = path.join(__dirname, "/client/dist");
app.use(express.static(distPath));
app.use(async (req, res, next) => {
  await connectDB();
  next();
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/proposals', require('./routes/proposals'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/user', require('./routes/user'));
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));