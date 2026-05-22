const db = require("../db");

// SAVE FILE RECORD
exports.saveFile = async (req, res) => {
  try {
    const { cid, filename, size, mime_type } = req.body;
    const userId = req.user.id;

    if (!cid || !filename) {
      return res.status(400).json({ message: "CID and filename required" });
    }

    await db.query(
      `INSERT INTO files (user_id, cid, filename, size, mime_type)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, cid, filename, size, mime_type]
    );

    res.json({ message: "File saved successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET USER HISTORY
exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await db.query(
      "SELECT * FROM files WHERE user_id = $1 ORDER BY upload_date DESC",
      [userId]
    );

    res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE FILE
exports.deleteFile = async (req, res) => {
  try {
    const fileId = req.params.id;
    const userId = req.user.id;

    await db.query(
      "DELETE FROM files WHERE id = $1 AND user_id = $2",
      [fileId, userId]
    );

    res.json({ message: "File deleted" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
