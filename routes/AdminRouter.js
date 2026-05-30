const express = require("express");
const router = express.Router();
const User = require("../db/userModel");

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

    req.session.user = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };

    res.status(200).json(req.session.user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/logout", (req, res) => {
  if (!req.session.user) {
    return res.status(400).json({ message: "Not logged in" });
  }

  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Logout error" });
    res.status(200).json({ message: "Logged out" });
  });
});

router.post("/register", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location,
      description,
      occupation,
    } = req.body;

    if (!login_name || !login_name.trim()) {
      return res.status(400).json({ message: "login_name is required" });
    }
    if (!password || !password.trim()) {
      return res.status(400).json({ message: "password is required" });
    }
    if (!first_name || !first_name.trim()) {
      return res.status(400).json({ message: "first_name is required" });
    }
    if (!last_name || !last_name.trim()) {
      return res.status(400).json({ message: "last_name is required" });
    }

    const existing = await User.findOne({ login_name });
    if (existing) {
      return res.status(400).json({ message: "login_name already exists" });
    }

    const newUser = await User.create({
      login_name: login_name.trim(),
      password,
      first_name,
      last_name,
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    });

    res.status(200).json({ login_name: newUser.login_name, _id: newUser._id });
  } catch (err) {
    res.status(500).json({ message: "Register error", error: err.message });
  }
});

module.exports = router;
