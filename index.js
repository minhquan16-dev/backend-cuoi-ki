const express = require("express");
const app = express();
const cors = require("cors");
const jwt = require("jsonwebtoken");
const dbConnect = require("./db/dbConnect");

const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");
const SchemaInfo = require("./db/schemaInfo");

const JWT_SECRET = "photo-sharing-secret-key";

dbConnect();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Phục vụ ảnh
app.use("/images", express.static("images"));

// Routes KHÔNG cần đăng nhập
app.use("/admin", AdminRouter);

// POST /user - Registration (không cần đăng nhập)
app.post("/user", async (req, res) => {
  try {
    const { login_name, password, first_name, last_name, location, description, occupation } = req.body;
    const normalizedLoginName = login_name.trim();
    const normalizedFirstName = first_name.trim();
    const normalizedLastName = last_name.trim();

    if (!normalizedLoginName) {
      return res.status(400).json({ message: "login_name is required" });
    }
    if (!password || !password.trim()) {
      return res.status(400).json({ message: "password is required" });
    }
    if (!normalizedFirstName) {
      return res.status(400).json({ message: "first_name is required" });
    }
    if (!normalizedLastName) {
      return res.status(400).json({ message: "last_name is required" });
    }

    const User = require("./db/userModel");
    const existing = await User.findOne({ login_name: normalizedLoginName });
    if (existing) {
      return res.status(400).json({ message: "login_name already exists" });
    }

    const newUser = await User.create({
      login_name: normalizedLoginName,
      password,
      first_name: normalizedFirstName,
      last_name: normalizedLastName,
      location: location.trim() || "",
      description: description.trim() || "",
      occupation: occupation.trim() || "",
    });

    res.status(200).json({ login_name: newUser.login_name, _id: newUser._id });
  } catch (err) {
    res.status(500).json({ message: "Register error", error: err.message });
  }
});

// --- AUTH MIDDLEWARE (JWT) ---
function requireLogin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized - not logged in" });
  }
  try {
    const token = authHeader.split(" ")[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

app.use(requireLogin);

// Routes CẦN đăng nhập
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

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
