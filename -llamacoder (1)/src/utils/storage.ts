import { Question, Answer, QuizData } from '../types';

const STORAGE_KEY = 'quizflow_data';

export const getQuizData = (): QuizData => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    return JSON.parse(data);
  }
  return { questions: [], answers: [] };
};

export const saveQuizData = (data: QuizData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const addQuestion = (question: Omit<Question, 'id' | 'createdAt'>): Question => {
  const data = getQuizData();
  const newQuestion: Question = {
    ...question,
    id: Date.now().toString(),
    createdAt: Date.now(),
  };
  data.questions.push(newQuestion);
  saveQuizData(data);
  return newQuestion;
};

export const getQuestionById = (id: string): Question | undefined => {
  const data = getQuizData();
  return data.questions.find(q => q.id === id);
};

export const addAnswer = (answer: Omit<Answer, 'id' | 'timestamp'>): Answer => {
  const data = getQuizData();
  const newAnswer: Answer = {
    ...answer,
    id: Date.now().toString(),
    timestamp: Date.now(),
  };
  data.answers.push(newAnswer);
  saveQuizData(data);
  return newAnswer;
};

export const getAnswersByQuestionId = (questionId: string): Answer[] => {
  const data = getQuizData();
  return data.answers.filter(a => a.questionId === questionId);
};

export const deleteQuestion = (id: string): void => {
  const data = getQuizData();
  data.questions = data.questions.filter(q => q.id !== id);
  data.answers = data.answers.filter(a => a.questionId !== id);
  saveQuizData(data);
};

export const getAllQuestions = (): Question[] => {
  const data = getQuizData();
  return data.questions.sort((a, b) => b.createdAt - a.createdAt);
};