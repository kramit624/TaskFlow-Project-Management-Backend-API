const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const uploadImage = require("../utils/avatarPic.util");

// Register a new user
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Upload avatar picture
    let avatarPicUrl = "";

    if (req.file) {
      avatarPicUrl = await uploadImage.uploadAvatarPic(
        req.file,
        req.file.originalname,
        "/avatarPics",
      );
    }

    // Create new user
    const newUser = await userModel.create({
      name,
      email,
      password: hashedPassword,
      avatar: avatarPicUrl.url,
    });


    return res
      .status(201)
      .json({
        status: "success",
        message: "User registered successfully",
        data: {
          user: {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            avatar: newUser.avatar,
          },
        },
      });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
}


// Login user
async function login(req, res) {

    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await userModel.findOne({ email }).select("+password");
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // Generate JWT token
        const token = jwt.sign({ id: user._id}, process.env.JWT_SECRET || "testsecret", {
            expiresIn: "7d",
        });

        // Set token in HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
        });

        return res.status(200).json({
            status: "success",
            message: "User logged in successfully",
            data:{
              token,
              user:{
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
              }
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

// Get current user
async function getMe(req, res) {
  return res.status(200).json({
    status: "success",
    data: {
      user: req.user,
    },
  });
}

module.exports = {
    register,
    login,
    getMe,
};