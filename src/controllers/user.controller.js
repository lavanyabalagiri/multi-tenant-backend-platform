import jwt from "jsonwebtoken";
import { RevokedToken } from "../models/index.js";

export const logout = async (req, res) => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ message: "Access token required" });
    }

    const decoded = jwt.verify(
      accessToken,
      process.env.JWT_SECRET,
      { ignoreExpiration: true }
    );

    await RevokedToken.create({
      token: accessToken,
      user_id: decoded.user_id,
      expires_at: new Date(decoded.exp * 1000)
    });

    return res.json({ message: "Logged out successfully" });

  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ message: "Logout failed" });
  }
};
