const express = require("express");
const {
  createBoard,
  getBoards,
  getBoard,
  addMember,
  deleteBoard,
} = require("../controllers/board.controller.js");

const { protect } = require("../middleware/auth.middleware.js");

const router = express.Router();

// Create board
router.post("/", protect, createBoard);

// Get all boards for logged user
router.get("/", protect, getBoards);

// Get single board
router.get("/:id", protect, getBoard);

// Add member
router.post("/:id/members", protect, addMember);

// Delete board
router.delete("/:id", protect, deleteBoard);

module.exports = router;
