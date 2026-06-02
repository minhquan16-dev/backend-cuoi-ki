const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");

const JWT_SECRET = "photo-sharing-secret-key";

// POST /admin/login
router.post("/login", async (req, res) => {
  try {
    const { login_name, password } = req.body;
    if (!login_name || !password) {
      return res.status(400).json({ message: "login_name and password are required" });
    }

    const user = await User.findOne({ login_name });
    if (!user) {
      return res.status(400).json({ message: "login_name does not exist" });
    }
    if (user.password !== password) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    // Tạo JWT token
    const payload = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });

    res.status(200).json({ ...payload, token });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /admin/logout
router.post("/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(400).json({ message: "User is not currently logged in" });
  }
  try {
    jwt.verify(authHeader.split(" ")[1], JWT_SECRET);
    res.status(200).json({ message: "Logged out" });
  } catch (err) {
    return res.status(400).json({ message: "User is not currently logged in" });
  }
});



module.exports = router;
