const express = require("express");
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  moveTask,
} = require("../controllers/task.controller");

const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

// Create task
router.post("/", protect, createTask);

// Get tasks for board
router.get("/:boardId", protect, getTasks);

// Update task (title/description)
router.put("/:id", protect, updateTask);

// Move task (drag & drop)
router.put("/move/:id", protect, moveTask);

// Delete task
router.delete("/:id", protect, deleteTask);

module.exports = router;
