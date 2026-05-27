const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");

// Import các Router
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const SchemaInfo = require("./db/schemaInfo"); // Để làm API /test/info
// const CommentRouter = require("./routes/CommentRouter");
// Kết nối Database
dbConnect();

app.use(cors());
app.use(express.json());

// 1. Phục vụ các file ảnh trong thư mục images (Rất quan trọng để hiện ảnh)
// Giả sử thư mục images nằm cùng cấp với file này
app.use("/images", express.static("images"));

// 2. Cấu hình Router khớp với yêu cầu đề bài
// Nếu trong UserRouter bạn đã viết router.get("/list"),
// thì ở đây app.use("/user", ...) sẽ tạo ra đường dẫn /user/list
app.use("/user", UserRouter);

// Nếu trong PhotoRouter bạn đã viết router.get("/photosOfUser/:id"),
// thì ở đây app.use("/", ...) sẽ tạo ra đường dẫn /photosOfUser/:id
app.use("/", PhotoRouter);

// app.use("/", CommentRouter);
// 3. API kiểm tra thông tin Schema (Yêu cầu trang 1)
app.get("/test/info", async (req, res) => {
  try {
    const info = await SchemaInfo.findOne({});
    res.status(200).json(info);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

// Bạn chọn cổng 8081 (Nhớ cập nhật cổng này trong fetchModelData.js ở Frontend)
const PORT = 8081;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
