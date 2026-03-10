export interface Question {
  id: string;
  title: string;
  type: 'multiple-choice' | 'true-false' | 'open-ended';
  options?: string[];
  correctAnswer?: string;
  createdAt: number;
}

export interface Answer {
  id: string;
  questionId: string;
  studentName: string;
  answer: string;
  timestamp: number;
}

export interface QuizData {
  questions: Question[];
  answers: Answer[];
}