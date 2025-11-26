const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs"); // Import file system module

const app = express();
app.use(cors({
  origin: "https://frontend-k0b7.onrender.com"
}));

// IMPORTANT: Make the 'uploads' folder public so frontend can access files
app.use("/uploads", express.static("uploads"));

// File storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Check if folder exists, if not create it (optional safety check)
    if (!fs.existsSync('uploads')) {
        fs.mkdirSync('uploads');
    }
    cb(null, "uploads/"); 
  },
  filename: (req, file, cb) => {
    // Clean the filename to avoid spaces/special chars issues
    const uniqueSuffix = (Date.now() +'-'+ file.originalname);
    cb(null, uniqueSuffix);
  },
});

const upload = multer({ storage });

// 1. UPLOAD ROUTE
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ message: "File uploaded successfully!", file: req.file });
});

// 2. GET FILES ROUTE (Reads the 'uploads' folder directly)
app.get("/files", (req, res) => {
  const directoryPath = path.join(__dirname, "uploads");

  fs.readdir(directoryPath, (err, files) => {
    if (err) {
      return res.status(500).send({ message: "Unable to scan files!" });
    }

    // Map files to an array of objects for the frontend
    let fileInfos = files.map((file) => {
      return {
        filename: file,
        _id: file, // Using filename as ID since we don't have a database
      };
    });

    res.status(200).send(fileInfos);
  });
});

// 3. DELETE ROUTE
app.delete("/files/:filename", (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, "uploads", filename);

  fs.unlink(filePath, (err) => {
    if (err) {
      return res.status(500).send({ message: "Could not delete the file. " + err });
    }
    res.status(200).send({ message: "File successfully deleted." });
  });
});

app.listen(5000, () => console.log("Server running on port 5000"));
