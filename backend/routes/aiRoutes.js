const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const { chatWithAI } = require("../controllers/aiController");

// Protect AI endpoint with JWT authentication
router.use(protect);

// AI chat endpoint
router.post("/chat", chatWithAI);

module.exports = router;