const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const appointmentRoutes = require("./routes/appointments");
const reviewRoutes = require("./routes/reviews");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 5000;
const rootDir = path.join(__dirname, "..");

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(rootDir));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ success: false, message: "Invalid JSON payload." });
  }

  return next(err);
});

app.get("/api/test", (req, res) => {
  return res.status(200).json({ success: true, data: { message: "API working" } });
});

app.use("/api/appointments", appointmentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", (req, res) => {
  return res.status(404).json({ success: false, message: "API route not found" });
});

app.get("/", (req, res) => {
  return res.sendFile(path.join(rootDir, "index.html"));
});

app.get("*", (req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ success: false, message: "API route not found" });
  }

  const requestedPath = req.path === "/" ? "index.html" : req.path.replace(/^\/+/, "");
  const filePath = path.join(rootDir, requestedPath);

  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }

  return res.status(404).sendFile(path.join(rootDir, "index.html"));
});

app.use((err, req, res, next) => {
  if (req.path.startsWith("/api")) {
    console.error("API error:", err.message);
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || "Internal server error"
    });
  }

  return next(err);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
