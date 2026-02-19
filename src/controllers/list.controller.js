const listModel = require("../models/list.model");
const boardModel = require("../models/board.model");
const taskModel = require("../models/task.model");


// Create a new list
const createList = async (req, res) => {
  try {
    const { title, boardId } = req.body;

    const board = await boardModel.findById(boardId);

    if (!board)
      return res.status(404).json({
        status: "error",
        message: "Board not found",
      });

    // Check membership
    const isMember = board.members.some(
      (member) => member.toString() === req.user._id.toString(),
    );

    if (!isMember)
      return res.status(403).json({
        status: "error",
        message: "Access denied",
      });

    // Find last position
    const lastList = await listModel.findOne({ board: boardId }).sort({
      position: -1,
    });

    const position = lastList ? lastList.position + 1 : 0;

    const list = await listModel.create({
      title,
      board: boardId,
      position,
    });

    // Emit real-time event to board room
    const io = req.app.get("io");
    io.to(list.board.toString()).emit("listCreated", list);

    res.status(201).json({
      status: "success",
      data: { list },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get all lists for a board
const getLists = async (req, res) => {
  try {
    const { boardId } = req.params;

    const lists = await listModel
      .find({ board: boardId })
      .sort({ position: 1 });

    res.json({
      status: "success",
      results: lists.length,
      data: { lists },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Update list title
const updateList = async (req, res) => {
  try {
    const { title } = req.body;

    const list = await listModel.findById(req.params.id);

    if (!list)
      return res.status(404).json({
        status: "error",
        message: "List not found",
      });

    list.title = title || list.title;

    await list.save();

    res.json({
      status: "success",
      data: { list },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Delete a list and all its tasks
const deleteList = async (req, res) => {
  try {
    const list = await listModel.findById(req.params.id);

    if (!list)
      return res.status(404).json({
        status: "error",
        message: "List not found",
      });

    // Delete all tasks in this list
    await taskModel.deleteMany({ list: list._id });

    await list.deleteOne();

    res.json({
      status: "success",
      message: "List deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Reorder lists within a board
const reorderLists = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { lists } = req.body;

    if (!Array.isArray(lists))
      return res.status(400).json({
        status: "error",
        message: "Invalid data format",
      });

    // Update each list position
    const bulkOps = lists.map((list) => ({
      updateOne: {
        filter: { _id: list.id, board: boardId },
        update: { position: list.position },
      },
    }));

    await listModel.bulkWrite(bulkOps);

    const io = req.app.get("io");
    io.to(boardId).emit("listsReordered", lists);

    res.json({
      status: "success",
      message: "Lists reordered successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


module.exports = {
  createList,
  getLists,
  updateList,
  reorderLists,
  deleteList,
};