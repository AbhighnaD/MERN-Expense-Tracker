const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    getMe
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");


// Registration Route
router.post("/register", registerUser);

// Login Route
router.post("/login", loginUser);

// Get Logged-in User Route
router.get("/me", protect, getMe);


module.exports = router;