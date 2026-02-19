const express = require("express");
const {
  createList,
  getLists,
  updateList,
  reorderLists,
  deleteList,
} = require("../controllers/list.controller");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

// Create list
router.post("/", protect, createList);

// Get lists for a board
router.get("/:boardId", protect, getLists);

// Update list title
router.put("/:id", protect, updateList);

// Reorder lists
router.put("/reorder/:boardId", protect, reorderLists);

// Delete list
router.delete("/:id", protect, deleteList);

module.exports = router;
