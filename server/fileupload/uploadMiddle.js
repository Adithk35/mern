const multer = require("multer");

const { CloudinaryStorage } = require("multer-storage-cloudinary");

const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,

  params: {
    folder: "mern-uploads",
    allowed_formats: ["jpg", "jpeg", "png", "webp","mp4"],
  },
});

const upload = multer({ 
  storage: storage,

  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },

});

module.exports = upload;
