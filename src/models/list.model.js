const mongoose = require("mongoose");

const listSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "board",
      required: true,
      index: true,
    },

    position: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

listSchema.index({ board: 1, position: 1 });

const listModel = mongoose.model("list", listSchema);

module.exports = listModel;
