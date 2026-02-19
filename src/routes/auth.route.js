const express = require('express');
const upload = require("../middleware/imageUpload.middleware");
const { register, login, getMe } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();


router.post('/register', upload.single("avatar"), register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
