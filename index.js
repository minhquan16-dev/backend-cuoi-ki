const express = require("express");
const app = express();
const cors = require("cors");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");

const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");
const SchemaInfo = require("./db/schemaInfo");

dbConnect();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());

app.use(session({
  secret: "photo-sharing-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 },
}));

app.use("/images", express.static("images"));
app.use("/admin", AdminRouter);

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Unauthorized - not logged in" });
  }
  next();
}

app.use(requireLogin);
app.use("/user", UserRouter);
app.use("/", PhotoRouter);

app.get("/test/info", async (req, res) => {
  try {
    const info = await SchemaInfo.findOne({});
    res.status(200).json(info);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.get("/", (req, res) => {
  res.send({ message: "Hello from photo-sharing app API!" });
});

const PORT = 8081;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
