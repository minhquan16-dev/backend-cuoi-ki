const express = require("express");
const router = express.Router();
const User = require("../db/userModel");
const Photo = require("../db/photoModel");

router.get("/list", async (req, res) => {
  try {
    const users = await User.find({}).select("_id first_name last_name").lean();
    const photos = await Photo.find({}).select("user_id comments.user_id").lean();
    const photoCntByUser = {};
    const cmtCntByUser = {};

    photos.forEach((p) => {
      const userId = p.user_id.toString();
      photoCntByUser[userId] = (photoCntByUser[userId] || 0) + 1;

      p.comments.forEach((c) => {
        const cmtId = c.user_id.toString();
        cmtCntByUser[cmtId] = (cmtCntByUser[cmtId] || 0) + 1;
      });
    });

    const userWithCnt = users.map((user) => {
      const userId = user._id.toString();
      return {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        photoCount: photoCntByUser[userId] || 0,
        commentCount: cmtCntByUser[userId] || 0,
      };
    });
    res.status(200).json(userWithCnt);
  } catch (err) {
    res.status(500).json({ message: "Get user list error", error: err.message });
  }
});

router.get("/commentsOfUser/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    const photoHaveCmtUser = await Photo.find({ "comments.user_id": userId }).select(
      "_id file_name user_id comments"
    );
    const ownerPhoto = [...new Set(photoHaveCmtUser.map((photo) => photo.user_id.toString()))];
    const photoU = await Photo.find({ user_id: { $in: ownerPhoto } })
      .select("_id user_id date_time")
      .sort({ date_time: 1 });
    const photoIndex = {};

    photoU.forEach((photo) => {
      const uId = photo.user_id.toString();
      if (!photoIndex[uId]) {
        photoIndex[uId] = [];
      }
      photoIndex[uId].push(photo._id.toString());
    });

    const userComments = [];
    photoHaveCmtUser.forEach((photo) => {
      const ownerId = photo.user_id.toString();
      const photoIdx = photoIndex[ownerId].indexOf(photo._id.toString());
      photo.comments.forEach((cmt) => {
        if (cmt.user_id.toString() === userId) {
          userComments.push({
            _id: cmt._id,
            comment: cmt.comment,
            date_time: cmt.date_time,
            photo_file_name: photo.file_name,
            photo_owner_id: photo.user_id,
            photo_index: photoIdx,
          });
        }
      });
    });
    res.status(200).json(userComments);
  } catch (err) {
    res.status(400).json({ message: "Get comments error", error: err.message });
  }
});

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

module.exports = router;
