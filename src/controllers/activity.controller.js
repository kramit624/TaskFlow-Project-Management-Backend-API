const activityModel = require("../models/activity.model");
const boardModel = require("../models/board.model");

// Get recent activities for a board
const getActivities = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { action } = req.query;

    // Check if the board exists and if the user is a member
    const board = await boardModel.findById(boardId);

    if (!board)
      return res.status(404).json({
        status: "error",
        message: "Board not found",
      });

    // Check if the user is a member of the board
    const isMember = board.members.some(
      (member) => member.toString() === req.user._id.toString(),
    );

    if (!isMember)
      return res.status(403).json({
        status: "error",
        message: "Access denied",
      });

    // Build query (Search + Board filter)
    let query = { board: boardId };

    if (action) {
      query.action = action;
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get total count of activities for pagination
    const total = await activityModel.countDocuments(query);

    // Fetch recent activities for the board, sorted by most recent
    const activities = await activityModel
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("performedBy", "name")
      .populate("task", "title");

    res.json({
      status: "success",
      page,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
      data: { activities },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

module.exports = { getActivities };
