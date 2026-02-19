const mongoose = require("mongoose");


// Socket.IO configuration for real-time updates
module.exports = (io) => {
  io.on("connection", (socket) => {

    // Join a board room for real-time updates
    socket.on("joinBoard", (boardId) => {
      if (!mongoose.Types.ObjectId.isValid(boardId)) {
        console.log("Invalid boardId:", boardId);
        return;
      }

      // Join the socket to a room named after the boardId
      socket.join(boardId);
      console.log(`Socket ${socket.id} joined board ${boardId}`);
    });

    // Leave a board room
    socket.on("leaveBoard", (boardId) => {
      socket.leave(boardId);
      console.log(`Socket ${socket.id} left board ${boardId}`);
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
};
