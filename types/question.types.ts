export interface Question {
  id: string;
  content: string | null;
  images?: string[];
  authorType?: string;
  authorName?: string;
  authorImage?: string | null;
  authorGender?: string | null;
  createdAt: string;
}

export interface QuestionsResponse {
  questions: {
    data: Question[];
    total: number;
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
}
