const taskModel = require("../models/task.model");
const listModel = require("../models/list.model");
const boardModel = require("../models/board.model");
const activityModel = require("../models/activity.model");


// Create a new task
const createTask = async (req, res) => {
  try {
    const { title, description, boardId, listId } = req.body;

    const board = await boardModel.findById(boardId);
    if (!board)
      return res
        .status(404)
        .json({ status: "error", message: "Board not found" });

        // Check if user is member of board
    const isMember = board.members.some(
      (member) => member.toString() === req.user._id.toString(),
    );

    if (!isMember)
      return res
        .status(403)
        .json({ status: "error", message: "Access denied" });

    // Find last position inside list
    const lastTask = await taskModel.findOne({ list: listId }).sort({
      position: -1,
    });

    // New task will be added at the end of the list
    const position = lastTask ? lastTask.position + 1 : 0;

    const task = await taskModel.create({
      title,
      description,
      board: boardId,
      list: listId,
      createdBy: req.user._id,
      position,
    });

    // Creating activity log
    const activity = await activityModel.create({
      board: task.board,
      task: task._id,
      action: "TASK_CREATED",
      performedBy: req.user._id,
    });

    // Emit event
    const io = req.app.get("io");
    io.to(task.board.toString()).emit("taskCreated", task);
    io.to(task.board.toString()).emit("activityCreated", activity);

    res.status(201).json({
      status: "success",
      data: { task },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

// Get all tasks for a board (optionally filter by list)
const getTasks = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { search } = req.query;

    // Check if board exists
    const board = await boardModel.findById(boardId);
    if (!board) {
      return res
        .status(404)
        .json({ status: "error", message: "Board not found" });
    }

    // Check membership
    const isMember = board.members.some(
      (member) => member.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res
        .status(403)
        .json({ status: "error", message: "Access denied" });
    }

    // Build query (Search + Board filter)
    let query = { board: boardId };

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Get total count of tasks for pagination
    const total = await taskModel.countDocuments(query);

    const tasks = await taskModel
      .find(query)
      .sort({ list: 1, position: 1 })
      .skip(skip)
      .limit(limit);

    res.json({
      status: "success",
      page,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
      data: { tasks },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Update task details (title, description)
const updateTask = async (req, res) => {
  try {
    const { title, description } = req.body;

    const board = await boardModel.findById(task.board);

    const isMember = board.members.some(
      (member) => member.toString() === req.user._id.toString(),
    );

    if (!isMember)
      return res.status(403).json({
        status: "error",
        message: "Access denied",
      });

    const task = await taskModel.findById(req.params.id);

    if (!task)
      return res
        .status(404)
        .json({ status: "error", message: "Task not found" });

    // Only update fields that are provided
    task.title = title || task.title;
    task.description = description || task.description;

    await task.save();

    const activity = await activityModel.create({
      board: task.board,
      task: task._id,
      action: "TASK_UPDATED",
      performedBy: req.user._id,
    });

    // Emit event
    const io = req.app.get("io");
    io.to(task.board.toString()).emit("taskUpdated", task);
    io.to(task.board.toString()).emit("activityCreated", activity);

    res.json({
      status: "success",
      data: { task },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

// Move task to different list or reorder within same list
const moveTask = async (req, res) => {
  try {
    const { newListId, newPosition } = req.body;

    const task = await taskModel.findById(req.params.id);
    if (!task)
      return res.status(404).json({
        status: "error",
        message: "Task not found",
      });

    // Store old list and position for later updates
    const oldListId = task.list;
    const oldPosition = task.position;

    // Find new list and check if it exists
    const newList = await listModel.findById(newListId);
    if (!newList)
      return res.status(404).json({
        status: "error",
        message: "Destination list not found",
      });

    // Check user is member of destination board
    const board = await boardModel.findById(newList.board);

    const isMember = board.members.some(
      (member) => member.toString() === req.user._id.toString(),
    );

    if (!isMember)
      return res.status(403).json({
        status: "error",
        message: "Access denied",
      });

    // CASE 1: Same list reorder
    if (oldListId.toString() === newListId.toString()) {
      await taskModel.updateMany(
        {
          list: oldListId,
          position: { $gt: oldPosition },
        },
        { $inc: { position: -1 } },
      );

      await taskModel.updateMany(
        {
          list: newListId,
          position: { $gte: newPosition },
        },
        { $inc: { position: 1 } },
      );
    } else {
      // CASE 2: Different list or board

      // Shift old list positions down
      await taskModel.updateMany(
        {
          list: oldListId,
          position: { $gt: oldPosition },
        },
        { $inc: { position: -1 } },
      );

      // Shift new list positions up
      await taskModel.updateMany(
        {
          list: newListId,
          position: { $gte: newPosition },
        },
        { $inc: { position: 1 } },
      );
    }

    // Finally update task
    task.list = newListId;
    task.board = newList.board;
    task.position = newPosition;

    await task.save();

    const activity = await activityModel.create({
      board: task.board,
      task: task._id,
      action: "TASK_MOVED",
      performedBy: req.user._id,
    });

    // Emit event
    const io = req.app.get("io");
    io.to(task.board.toString()).emit("taskMoved", task);
    io.to(task.board.toString()).emit("activityCreated", activity);

    res.json({
      status: "success",
      data: { task },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


// Delete a task
const deleteTask = async (req, res) => {
  try {
    const task = await taskModel.findById(req.params.id);

    const board = await boardModel.findById(task.board);

    const isMember = board.members.some(
      (member) => member.toString() === req.user._id.toString(),
    );

    // Check if user is member of board
    if (!isMember)
      return res.status(403).json({
        status: "error",
        message: "Access denied",
      });

    if (!task)
      return res
        .status(404)
        .json({ status: "error", message: "Task not found" });

    const boardId = task.board;

    await task.deleteOne();

    // Creating activity log
    const activity = await activityModel.create({
      board: boardId,
      task: task._id,
      action: "TASK_DELETED",
      performedBy: req.user._id,
    });

    const io = req.app.get("io");
    io.to(boardId.toString()).emit("taskDeleted", task._id);

    res.json({
      status: "success",
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  moveTask,
  deleteTask,
};
