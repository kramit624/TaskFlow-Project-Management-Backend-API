const boardModel = require("../models/board.model.js");

// Create new board
const createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({
        status: "error",
        message: "Title is required",
      });
    }

    // Create board with owner and initial member as creator
    const board = await boardModel.create({
      title,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    res.status(201).json({
      status: "success",
      data: { board },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get all boards for logged in user
const getBoards = async (req, res) => {
  try {
    const boards = await boardModel.find({
      members: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      status: "success",
      results: boards.length,
      data: { boards },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get single board with membership check
const getBoard = async (req, res) => {
  try {
    const board = await boardModel.findById(req.params.id);

    if (!board) {
      return res.status(404).json({
        status: "error",
        message: "Board not found",
      });
    }

    // Check membership
    if (
      !board.members.some(
        (member) => member.toString() === req.user._id.toString(),
      )
    ) {
      return res.status(403).json({
        status: "error",
        message: "Access denied",
      });
    }

    res.json({
      status: "success",
      data: { board },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


// Add member to board (only owner can add)
const addMember = async (req, res) => {
  try {
    const { userId } = req.body;

    const board = await boardModel.findById(req.params.id);

    if (!board) {
      return res.status(404).json({
        status: "error",
        message: "Board not found",
      });
    }

    // Only owner can add members
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: "error",
        message: "Only owner can add members",
      });
    }

    if (!board.members.includes(userId)) {
      board.members.push(userId);
      await board.save();
    }

    res.json({
      status: "success",
      message: "Member added successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Delete board (only owner can delete)
const deleteBoard = async (req, res) => {
  try {
    const board = await boardModel.findById(req.params.id);

    if (!board) {
      return res.status(404).json({
        status: "error",
        message: "Board not found",
      });
    }

    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: "error",
        message: "Only owner can delete board",
      });
    }

    await board.deleteOne();

    res.json({
      status: "success",
      message: "Board deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


module.exports = {
  createBoard,
  getBoards,
  getBoard,
  deleteBoard,
  addMember,
};
