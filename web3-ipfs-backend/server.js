require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

// Route Imports
const authRoutes = require("./routes/authRoutes");
const fileRoutes = require("./routes/fileRoutes");

const app = express();

app.use(cors());
app.use(express.json());


// ============================
//  ROUTES
// ============================
app.use("/api/auth", authRoutes);   // Authentication Routes
app.use("/api/files", fileRoutes);  // File Upload & History Routes


// ============================
//  POSTGRESQL CONNECTION TEST
// ============================
db.query("SELECT NOW()")
  .then(() => console.log("✅ PostgreSQL Connected Successfully!"))
  .catch((err) => console.log("❌ PostgreSQL Connection Failed:", err.message));


// ============================
//  TEST ROUTE
// ============================
app.get("/", (req, res) => {
    res.send("Backend Server Running...");
});


// ============================
//  SERVER START
// ============================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
