const imagekit = require("../config/imagekit");

// Utility function to upload avatar picture to ImageKit
const uploadAvatarPic = async (file) => {

  try {
    // Convert file buffer to base64 string
    const base64File = file.buffer.toString("base64");

    // Upload to ImageKit
    const result = await imagekit.files.upload({
      file: base64File,
      fileName: file.originalname,
      folder: "/avatarPics",
      useUniqueFileName: true,
    });
    return result;
  } catch (err) {
    throw new Error("Error uploading avatar picture");
  }
  
};

module.exports = {
  uploadAvatarPic,
};
