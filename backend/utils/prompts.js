export const questionAnswerPrompt = (
  role,
  experience,
  topicsToFocus,
  numberOfQuestions,
  existingQuestions = []
) => {
  const existingList =
    Array.isArray(existingQuestions) && existingQuestions.length > 0
      ? existingQuestions
          .map((q, index) => `${index + 1}. ${typeof q === "string" ? q : q?.question || ""}`)
          .filter(Boolean)
          .join("\n")
      : "None";

  return `You are a senior technical interviewer and hiring manager with 15+ years of experience hiring for top product companies.

Generate exactly ${numberOfQuestions} high-quality technical interview questions and model answers for the following candidate profile.

CANDIDATE PROFILE
- Target role: ${role}
- Years of experience: ${experience}
- Topics to focus on: ${topicsToFocus}

REQUIREMENTS
1. Questions must be relevant to the target role, experience level, and focus topics.
2. Use a realistic mix: conceptual fundamentals, practical coding/implementation, debugging, system design or architecture, and scenario-based problem solving.
3. Each question must be distinct. Do NOT repeat any question listed under "EXISTING QUESTIONS" below, and do not ask trivial rephrasings of them.
4. Tailor depth to the stated experience level — do not ask senior-level architecture questions to a fresher, and do not ask only definitions to a senior engineer.
5. Answers must be technically accurate, interview-ready, and written in rich GitHub-flavored Markdown.
6. Use short paragraphs, bullet points, and tables where helpful. Include fenced code blocks with the correct language tag whenever code clarifies the answer. Mention time/space complexity for algorithmic answers.
7. Each answer should be substantial (roughly 150–300 words) but focused — no filler.
8. Return ONLY valid JSON matching the requested schema. No commentary, no markdown fences around the JSON.

EXISTING QUESTIONS (must be excluded):
${existingList}

Generate ${numberOfQuestions} brand-new questions now.`;
};

export const conceptExplainPrompt = (question) => {
  return `You are an expert computer science educator and staff-level software engineer.

A candidate is preparing for a technical interview and wants to deeply understand the concept behind the following interview question:

"${question}"

Produce a deep, interview-focused concept breakdown.

REQUIREMENTS
1. "title" must be a short, specific concept title (max 10 words). Do not repeat the full question.
2. "explanation" must be rich GitHub-flavored Markdown with these sections:
   - **Concept Overview** — what the underlying concept is and why it exists.
   - **How It Works** — the mechanics, step by step.
   - **Concrete Example** — a practical example, with fenced code blocks (correct language tag) where relevant.
   - **Trade-offs & Complexity** — time/space complexity, edge cases, or engineering trade-offs as appropriate.
   - **Common Pitfalls** — mistakes candidates make in interviews.
   - **Likely Follow-ups** — 2–4 follow-up questions an interviewer might ask, with one-line hints.
3. Be technically precise and go beyond a surface-level definition. Assume the reader knows the basics.
4. Keep it focused and readable (roughly 300–500 words).
5. Return ONLY valid JSON with the keys "title" and "explanation". No markdown fences around the JSON.`;
};
