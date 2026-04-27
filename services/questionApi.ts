import { socialClient } from "@/lib/apiClient";
import { ENDPOINTS } from "@/constants/api";

export const questionApi = {
  getQuestions: (page = 1, limit = 10) =>
    socialClient.get(ENDPOINTS.QUESTIONS, { params: { page, limit } }),

  searchDoctors: (query: string, page = 1, limit = 10) =>
    socialClient.get(ENDPOINTS.SEARCH_ALL, {
      params: { q: query, page, limit },
    }),

  getQuestionById: (id: string) =>
    socialClient.get(ENDPOINTS.QUESTION_DETAIL(id)),

  createQuestion: (data: {
    content: string;
    specializationId?: string[];
    unknownId?: string;
  }) => socialClient.post(ENDPOINTS.CREATE_QUESTION, data),

  submitAnswer: (questionId: string, answer: string) =>
    socialClient.post(ENDPOINTS.ANSWER_QUESTION(questionId), { answer }),
};
