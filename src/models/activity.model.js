const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "board",
      required: true,
      index: true,
    },

    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "task",
    },

    action: {
      type: String,
      required: true,
      enum: [
        "TASK_CREATED",
        "TASK_UPDATED",
        "TASK_MOVED",
        "TASK_DELETED",
        "LIST_CREATED",
        "LIST_REORDERED",
        "MEMBER_ADDED",
      ],
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    metadata: {
      type: Object,
      default: {},
    },
  },
  { timestamps: true },
);

// For activity feed pagination
activitySchema.index({ board: 1, createdAt: -1 });

const activityModel = mongoose.model("activity", activitySchema);

module.exports = activityModel;
