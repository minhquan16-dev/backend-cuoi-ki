const express = require("express");
const router = express.Router();
const User = require("../db/userModel");
const Photo = require("../db/photoModel");

/**
 * 1. API: /list (Lấy danh sách kèm số lượng Ảnh & Bình luận cho Sidebar)
 */
router.get("/list", async (req, res) => {
  try {
    const users = await User.find({}).select("_id first_name last_name");

    const usersWithCounts = await Promise.all(
      users.map(async (user) => {
        // Đếm số ảnh của người dùng
        const photoCount = await Photo.countDocuments({ user_id: user._id });

        // Đếm số bình luận mà người này ĐÃ VIẾT (authored)
        const photosWithUserComments = await Photo.find({
          "comments.user_id": user._id,
        });
        let commentCount = 0;
        photosWithUserComments.forEach((p) => {
          p.comments.forEach((c) => {
            if (c.user_id && c.user_id.toString() === user._id.toString()) {
              commentCount++;
            }
          });
        });

        return {
          _id: user._id,
          first_name: user.first_name,
          last_name: user.last_name,
          photoCount: photoCount,
          commentCount: commentCount,
        };
      })
    );
    res.status(200).json(usersWithCounts);
  } catch (err) {
    res.status(500).json({ message: "Lỗi lấy danh sách", error: err });
  }
});

/**
 * 2. API: /:id (Lấy chi tiết 1 người dùng)
 */
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (err) {
    res.status(400).json({ message: "Invalid ID format" });
  }
});

/**
 * 3. API: /commentsOfUser/:id (Lấy tất cả bình luận để hiện Thumbnail và nhảy đúng vị trí Stepper)
 */
router.get("/commentsOfUser/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    // Tìm tất cả ảnh có chứa bình luận của người này
    const photos = await Photo.find({ "comments.user_id": userId });

    let userComments = [];

    // Duyệt qua từng bức ảnh để tính toán Photo Index
    for (const p of photos) {
      // Tìm vị trí của ảnh này trong danh sách ảnh của chủ sở hữu (phải sort theo thời gian giống UserPhotos)
      const ownerPhotos = await Photo.find({ user_id: p.user_id }).sort({
        date_time: 1,
      });
      const photoIndex = ownerPhotos.findIndex(
        (item) => item._id.toString() === p._id.toString()
      );

      p.comments.forEach((c) => {
        if (c.user_id && c.user_id.toString() === userId) {
          userComments.push({
            _id: c._id,
            comment: c.comment,
            date_time: c.date_time,
            photo_file_name: p.file_name,
            photo_owner_id: p.user_id,
            photo_index: photoIndex, // Trả về index để Frontend nhảy đúng ảnh
          });
        }
      });
    }
    res.status(200).json(userComments);
  } catch (err) {
    res.status(400).json({ message: "Lỗi lấy bình luận", error: err });
  }
});

module.exports = router;
