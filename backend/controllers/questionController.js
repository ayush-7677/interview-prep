import Question from "../models/Question.js";
import Session from "../models/Session.js";

/**
 * Confirms the question exists and belongs to a session owned by the user.
 * Returns { question, session } or null.
 */
const findOwnedQuestion = async (questionId, userId) => {
  const question = await Question.findById(questionId);
  if (!question) return null;

  const session = await Session.findOne({
    _id: question.session,
    user: userId,
  });
  if (!session) return null;

  return { question, session };
};

// @desc    Add new questions to an existing session
// @route   POST /api/questions/add
// @access  Private
export const addQuestions = async (req, res) => {
  try {
    const { sessionId, questions } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: "sessionId is required" });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "At least one question is required" });
    }

    const hasInvalidQuestion = questions.some(
      (q) =>
        !q ||
        typeof q.question !== "string" ||
        !q.question.trim() ||
        typeof q.answer !== "string" ||
        !q.answer.trim()
    );

    if (hasInvalidQuestion) {
      return res.status(400).json({
        message: "Each question must include non-empty question and answer text",
      });
    }

    const session = await Session.findOne({
      _id: sessionId,
      user: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const created = await Question.insertMany(
      questions.map((q) => ({
        session: session._id,
        question: q.question.trim(),
        answer: q.answer.trim(),
        note: q.note || "",
        isPinned: Boolean(q.isPinned),
      }))
    );

    session.questions.push(...created.map((q) => q._id));
    await session.save();

    return res.status(201).json(created);
  } catch (error) {
    console.error("addQuestions error:", error);
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Session not found" });
    }
    return res.status(500).json({ message: "Server error while adding questions" });
  }
};

// @desc    Toggle a question's pinned state
// @route   POST /api/questions/:id/pin
// @access  Private
export const togglePinQuestion = async (req, res) => {
  try {
    const owned = await findOwnedQuestion(req.params.id, req.user._id);

    if (!owned) {
      return res.status(404).json({ message: "Question not found" });
    }

    const { question } = owned;
    question.isPinned = !question.isPinned;
    await question.save();

    return res.json(question);
  } catch (error) {
    console.error("togglePinQuestion error:", error);
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Question not found" });
    }
    return res.status(500).json({ message: "Server error while updating pin" });
  }
};

// @desc    Update a question's personal note
// @route   POST /api/questions/:id/note
// @access  Private
export const updateQuestionNote = async (req, res) => {
  try {
    const { note } = req.body;

    if (typeof note !== "string") {
      return res.status(400).json({ message: "Note must be a string" });
    }

    const owned = await findOwnedQuestion(req.params.id, req.user._id);

    if (!owned) {
      return res.status(404).json({ message: "Question not found" });
    }

    const { question } = owned;
    question.note = note;
    await question.save();

    return res.json(question);
  } catch (error) {
    console.error("updateQuestionNote error:", error);
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Question not found" });
    }
    return res.status(500).json({ message: "Server error while saving note" });
  }
};
