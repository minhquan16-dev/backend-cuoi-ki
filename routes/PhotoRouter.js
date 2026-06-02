const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const Photo = require("../db/photoModel");
const router = express.Router();

// Cấu hình multer: lưu file vào thư mục images/ với tên unique
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "images"),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// GET /photosOfUser/:id - Lấy ảnh của user
router.get("/photosOfUser/:id", async (request, response) => {
  const id = request.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid ID format" });
  }
  try {
    const photos = await Photo.find({ user_id: id }).populate({
      path: "comments.user_id",
      model: "Users",
      select: "_id first_name last_name",
    });
    const processedPhotos = photos.map((p) => {
      const pObj = p.toObject();
      pObj.comments = pObj.comments.map((c) => ({
        ...c,
        user: c.user_id,
      }));
      return pObj;
    });
    response.status(200).json(processedPhotos);
  } catch (err) {
    response.status(500).json(err);
  }
});

// POST /commentsOfPhoto/:photo_id - Thêm comment vào ảnh
router.post("/commentsOfPhoto/:photo_id", async (req, res) => {
  try {
    const { comment } = req.body;
    if (!comment || comment.trim() === "") {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) {
      return res.status(400).json({ message: "Photo not found" });
    }

    photo.comments.push({
      comment,
      user_id: req.user._id,  // Lấy từ JWT token
      date_time: new Date(),
    });
    await photo.save();
    res.status(200).json(photo);
  } catch (err) {
    res.status(500).json({ message: "Add comment error", error: err.message });
  }
});

// POST /photos/new - Upload ảnh mới
router.post("/photos/new", upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file in request" });
    }

    const newPhoto = await Photo.create({
      file_name: req.file.filename,
      user_id: req.user._id,  // Lấy từ JWT token
      date_time: new Date(),
      comments: [],
    });
    res.status(200).json(newPhoto);
  } catch (err) {
    res.status(500).json({ message: "Upload photo error", error: err.message });
  }
});

module.exports = router;
