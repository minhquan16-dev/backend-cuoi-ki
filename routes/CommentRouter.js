const express = require("express");
const Photo = require("../db/photoModel");
const router = express.Router();

/**
 * API: /commentsOfUser/:id (Dùng cho phần Extra Credit)
 * Trả về danh sách tất cả các bình luận mà người dùng này đã viết trên mọi bức ảnh
 */
router.get("/commentsOfUser/:id", async (request, response) => {
  const userId = request.params.id;

  try {
    // 1. Tìm tất cả các tấm ảnh có chứa ít nhất 1 comment của userId này
    const photos = await Photo.find({
      "comments.user_id": userId,
    }).select("_id file_name comments");

    if (!photos || photos.length === 0) {
      return response.status(200).json([]);
    }

    // 2. Duyệt qua các tấm ảnh để trích xuất ra các comment của người này
    let userComments = [];
    photos.forEach((photo) => {
      photo.comments.forEach((comment) => {
        if (comment.user_id.toString() === userId) {
          userComments.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo_file_name: photo.file_name, // Để hiển thị ảnh nhỏ (thumbnail)
            photo_id: photo._id, // Để khi click vào thì nhảy đến trang ảnh
          });
        }
      });
    });

    response.status(200).json(userComments);
  } catch (err) {
    response.status(400).send("Invalid User ID");
  }
});

module.exports = router;
