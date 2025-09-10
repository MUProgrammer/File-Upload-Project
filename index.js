import express from "express";
const app = express();
import multer from "multer";
import path from "path";
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.set("view engine", "ejs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads");
  },
  filename: (req, file, cb) => {
    const newFileName = Date.now() + path.extname(file.originalname);
    cb(null, newFileName);
  },
});
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images are allowed"), false);
  }
};
const upload = multer({
  storage,
  limits: {
    fileSize: 1024 * 1024 * 5,
  },
  fileFilter,
});
app.get("/", (req, res) => {
  res.render("myform");
});
app.post(
  "/submitform",
  // upload.single("userfile"),
  upload.array("userfile", 3),
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).send("No file uploaded");
    }
    res.send(req.files);
  },
  (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).send(` Error: To may files uploaded ! `);
      }
      return res
        .status(400)
        .send(`Multer Error: ${error.message} : ${error.code}`);
    } else if (error) {
      return res.status(400).send(`Something went worng: ${error.message}`);
    }
    next();
  }
);
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
