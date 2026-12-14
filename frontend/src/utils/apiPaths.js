export const API_PATHS = {
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    PROFILE: "/api/auth/profile",
    UPLOAD_IMAGE: "/api/auth/upload-image",
  },
  SESSIONS: {
    CREATE: "/api/sessions/create",
    MY_SESSIONS: "/api/sessions/my-sessions",
    BY_ID: (id) => `/api/sessions/${id}`,
  },
  QUESTIONS: {
    ADD: "/api/questions/add",
    PIN: (id) => `/api/questions/${id}/pin`,
    NOTE: (id) => `/api/questions/${id}/note`,
  },
  AI: {
    GENERATE_QUESTIONS: "/api/ai/generate-questions",
    GENERATE_EXPLANATION: "/api/ai/generate-explanation",
  },
};
