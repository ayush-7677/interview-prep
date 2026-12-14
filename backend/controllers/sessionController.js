import Session from "../models/Session.js";
import Question from "../models/Question.js";

// @desc    Create a session with its generated questions
// @route   POST /api/sessions/create
// @access  Private
export const createSession = async (req, res) => {
  let session = null;

  try {
    const { role, experience, topicsToFocus, description, questions } = req.body;

    if (!role || !experience || !topicsToFocus) {
      return res.status(400).json({
        message: "Role, experience, and topicsToFocus are required",
      });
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

    session = await Session.create({
      user: req.user._id,
      role,
      experience,
      topicsToFocus,
      description: description || "",
      questions: [],
    });

    const questionDocs = await Question.insertMany(
      questions.map((q) => ({
        session: session._id,
        question: q.question.trim(),
        answer: q.answer.trim(),
        note: q.note || "",
        isPinned: Boolean(q.isPinned),
      }))
    );

    session.questions = questionDocs.map((q) => q._id);
    await session.save();

    const populated = await Session.findById(session._id).populate({
      path: "questions",
      options: { sort: { isPinned: -1, createdAt: 1, _id: 1 } },
    });

    return res.status(201).json(populated);
  } catch (error) {
    console.error("createSession error:", error);

    // Avoid leaving a half-created session behind if question insertion fails.
    if (session?._id) {
      try {
        await Question.deleteMany({ session: session._id });
        await session.deleteOne();
      } catch (cleanupError) {
        console.error("createSession cleanup error:", cleanupError);
      }
    }

    return res.status(500).json({ message: "Server error while creating session" });
  }
};

// @desc    Get all sessions belonging to the authenticated user
// @route   GET /api/sessions/my-sessions
// @access  Private
export const getMySessions = async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .populate({ path: "questions", select: "question isPinned note" });

    return res.json(sessions);
  } catch (error) {
    console.error("getMySessions error:", error);
    return res.status(500).json({ message: "Server error while fetching sessions" });
  }
};

// @desc    Get a single session with its questions
// @route   GET /api/sessions/:id
// @access  Private
export const getSessionById = async (req, res) => {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate({
      path: "questions",
      options: { sort: { isPinned: -1, createdAt: 1, _id: 1 } },
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    return res.json(session);
  } catch (error) {
    console.error("getSessionById error:", error);
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Session not found" });
    }
    return res.status(500).json({ message: "Server error while fetching session" });
  }
};

// @desc    Delete a session and all of its questions
// @route   DELETE /api/sessions/:id
// @access  Private
export const deleteSession = async (req, res) => {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    await Question.deleteMany({ session: session._id });
    await session.deleteOne();

    return res.json({ message: "Session deleted successfully" });
  } catch (error) {
    console.error("deleteSession error:", error);
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Session not found" });
    }
    return res.status(500).json({ message: "Server error while deleting session" });
  }
};
