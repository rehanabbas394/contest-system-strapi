import {
  ContestStatus,
  ContestType,
  QuestionType,
} from '../enums/contest.enum';

export interface ContestQuestionOptionResponse {
  id: number;
  optionText: string;
}

export interface ContestManageQuestionOptionResponse extends ContestQuestionOptionResponse {
  isCorrect: boolean;
}

export interface ContestQuestionResponse {
  id: number;
  questionText: string;
  questionType: QuestionType;
  marks: number;
  options: ContestQuestionOptionResponse[];
}

export interface ContestManageQuestionResponse {
  id: number;
  questionText: string;
  questionType: QuestionType;
  marks: number;
  orderNo: number;
  options: ContestManageQuestionOptionResponse[];
}

export interface ContestSummaryResponse {
  id: number;
  title: string;
  description: string;
  accessLevel: ContestType;
  contestStatus: ContestStatus;
  startTime: Date;
  endTime: Date;
  prizeDescription?: string | null;
  questionCount: number;
}

export interface ContestDetailResponse extends ContestSummaryResponse {
  questions: ContestQuestionResponse[];
}

export interface ContestManageDetailResponse extends ContestSummaryResponse {
  questions: ContestManageQuestionResponse[];
}

export interface ContestListResponse {
  data: ContestSummaryResponse[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}
