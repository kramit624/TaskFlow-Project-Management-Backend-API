const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { getActivities } = require("../controllers/activity.controller");

const router = express.Router();

router.get("/:boardId", protect, getActivities);

module.exports = router;
