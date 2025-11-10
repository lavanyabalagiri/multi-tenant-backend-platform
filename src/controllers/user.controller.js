// // routes/auth.route.js
// import express from "express";
// import bcrypt from "bcrypt";
// import User from "../models/User.js";

// const router = express.Router();

// router.post("/login", async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     if (!username || !password)
//       return res.status(400).json({ error: "Username and password are required" });

//     // Find user by username
//     const user = await User.findOne({ where: { username, deleted: false } });
//     if (!user)
//       return res.status(401).json({ error: "Invalid username or password" });

//     // Compare entered password with stored hash
//     const validPassword = await bcrypt.compare(password, user.password_hash);
//     if (!validPassword)
//       return res.status(401).json({ error: "Invalid username or password" });

//     // Optional: update last_login
//     await user.update({ last_login: new Date() });

//     // Optional: generate JWT token
//     // const token = jwt.sign({ id: user.user_id }, "SECRET_KEY", { expiresIn: "1h" });

//     return res.json({
//       message: "Login successful",
//       user: {
//         id: user.user_id,
//         username: user.username,
//         name: user.name,
//         email: user.email,
//       },
//       // token, // if you add JWT later
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

// export default router;
