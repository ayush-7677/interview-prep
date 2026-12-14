import express from "express";
import {
  addQuestions,
  togglePinQuestion,
  updateQuestionNote,
} from "../controllers/questionController.js";
import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/add", protect, addQuestions);
router.post("/:id/pin", protect, togglePinQuestion);
router.post("/:id/note", protect, updateQuestionNote);

export default router;
