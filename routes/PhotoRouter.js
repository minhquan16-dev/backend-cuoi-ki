const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel"); // Cần import thêm User để kiểm tra ID
const router = express.Router();

/**
 * API: /photosOfUser/:id
 * Trả về danh sách ảnh của người dùng kèm bình luận đã được populate thông tin người dùng
 */
router.get("/photosOfUser/:id", async (request, response) => {
  const id = request.params.id;

  // Kiểm tra ID có đúng định dạng MongoDB (24 ký tự) không
  const mongoose = require("mongoose");
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid ID format" });
  }

  try {
    // TÌM TẤT CẢ ẢNH CÓ user_id KHỚP VỚI ID TRUYỀN VÀO
    const photos = await Photo.find({ user_id: id }).populate({
      path: "comments.user_id",
      model: "Users", // Tên model User của bạn
      select: "_id first_name last_name",
    });

    // Xử lý đổi tên trường user_id -> user cho giống Lab 1 (như đã hướng dẫn trước đó)
    const processedPhotos = photos.map((p) => {
      const pObj = p.toObject();
      pObj.comments = pObj.comments.map((c) => ({
        ...c,
        user: c.user_id, // Gán object user vào trường user
      }));
      return pObj;
    });

    response.status(200).json(processedPhotos);
  } catch (err) {
    response.status(500).json(err);
  }
});

module.exports = router;
