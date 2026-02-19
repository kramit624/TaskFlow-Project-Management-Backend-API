const ImageKit = require("@imagekit/nodejs");

let imagekit;

if (!process.env.IMAGEKIT_PRIVATE_KEY) {
  // 🔥 Mock ImageKit in test mode
  imagekit = {
    upload: async () => ({
      url: "http://test-image-url.com/avatar.png",
    }),
  };
} else {
  imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  });
}

module.exports = imagekit;
