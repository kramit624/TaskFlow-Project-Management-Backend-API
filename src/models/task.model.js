const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      default: "",
    },

    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "board",
      required: true,
      index: true,
    },

    list: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "list",
      required: true,
      index: true,
    },

    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    position: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

// Index for ordering tasks inside a list
taskSchema.index({ board: 1, list: 1, position: 1 });

// Index for search
taskSchema.index({ title: "text" });

const taskModel = mongoose.model("task", taskSchema);

module.exports = taskModel;
