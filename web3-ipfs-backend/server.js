require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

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
//  MYSQL CONNECTION
// ============================
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
});

db.connect((err) => {
    if (err) {
        console.log("❌ MySQL Connection Failed:", err);
        return;
    }
    console.log("✅ MySQL Connected Successfully!");
});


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
