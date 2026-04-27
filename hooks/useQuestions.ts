import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  useQuery,
} from "@tanstack/react-query";
import { questionApi } from "@/services/questionApi";
import { specializationApi } from "@/services/specializationApi";

export function useQuestionsFeed() {
  return useInfiniteQuery({
    queryKey: ["questions", "feed"],
    queryFn: ({ pageParam = 1 }) =>
      questionApi.getQuestions(pageParam as number, 10).then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.questions?.meta?.hasNextPage
        ? last.questions.meta.page + 1
        : undefined,
  });
}

export function useCreateQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { content: string; specializationId?: string[]; unknownId?: string }) => 
      questionApi.createQuestion(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["questions", "feed"] }),
  });
}

export function useSubmitAnswer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      questionId,
      answer,
    }: {
      questionId: string;
      answer: string;
    }) => questionApi.submitAnswer(questionId, answer),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["questions"] }),
  });
}

export function useSpecializationsDropdown() {
  return useQuery({
    queryKey: ["specializations", "dropdown"],
    queryFn: () => specializationApi.getDropdown().then((r) => r.data),
  });
}
