import jwt from "jsonwebtoken";
import express from "express";
import User from "../models/user.js";
import { logout } from "../controllers/user.controller.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    console.log( process.env.JWT_SECRET);

    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Username and password are required.",
      });
    }

    const user = await User.findOne({
      where: { username, deleted: false },
    });

    if (!user) {
      return res.status(401).json({
        error: "Invalid username or password.",
      });
    }

    if (user.password_hash !== password) {
      return res.status(401).json({
        error: "Invalid username or password.",
      });
    }

    await user.update({ last_login: new Date() });

    // ✅ Generate JWT
    const token = jwt.sign(
      {
        user_id: user.user_id,
        username: user.username,
        db_name: user.db_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.user_id,
        username: user.username,
        name: user.name,
        email: user.email,
        db_name: user.db_name,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      error: "Internal server error.",
    });
  }
});

router.post("/logout",logout)

export default router;
