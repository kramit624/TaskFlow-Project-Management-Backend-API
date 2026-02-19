const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model.js");

const protect = async (req, res, next) => {
  try {
    let token = null;

    // Check Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // If not in header, check cookies
    if (!token && req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        status: "error",
        message: "Not authorized, token missing",
      });
    }

    //  Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "testsecret");

    // Fetch user
    const user = await userModel.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "User not found",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    return res.status(401).json({
      status: "error",
      message: "Not authorized, invalid token",
    });
  }
};

module.exports = { protect };