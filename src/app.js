const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.route');
const boardRoutes = require('./routes/board.route');
const listRoutes = require('./routes/list.route');
const taskRoutes = require("./routes/task.route");
const activityRoutes = require("./routes/activity.route");
const cors = require('cors');

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/tasks', taskRoutes);
app.use("/api/activity", activityRoutes);

module.exports = app;