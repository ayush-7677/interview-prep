import express from "express";
import {
  registerUser,
  loginUser,
  getProfile,
  uploadImage,
} from "../controllers/authController.js";
import protect from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getProfile);

// Wrap multer so file-type / size errors return clean JSON instead of crashing.
router.post("/upload-image", (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }
    next();
  });
}, uploadImage);

export default router;
