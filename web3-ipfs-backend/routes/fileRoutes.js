const express = require("express");
const router = express.Router();
const fileController = require("../controllers/fileController");
const authMiddleware = require("../middleware/authMiddleware");

// Save file upload
router.post("/upload", authMiddleware, fileController.saveFile);

// Get user file history
router.get("/history", authMiddleware, fileController.getHistory);

// Delete file
router.delete("/:id", authMiddleware, fileController.deleteFile);

module.exports = router;
