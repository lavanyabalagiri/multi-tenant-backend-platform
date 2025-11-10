// routes/auth.route.js
import express from "express";
import User from "../models/user";

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res.status(400).json({ error: "Username and password are required" });

    // Find user by username
    const user = await User.findOne({ where: { username, deleted: false } });
    if (!user)
      return res.status(401).json({ error: "Invalid username or password" });

    // ⚠️ Compare plain password directly
    if (user.password_hash !== password)
      return res.status(401).json({ error: "Invalid username or password" });

    // Optional: update last_login
    await user.update({ last_login: new Date() });

    return res.json({
      message: "Login successful",
      user: {
        id: user.user_id,
        username: user.username,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
