import { useEffect, useState } from 'react';
import TeacherView from './components/TeacherView';
import StudentView from './components/StudentView';

function App() {
  const [questionId, setQuestionId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const quizId = params.get('quiz');
    setQuestionId(quizId);
  }, []);

  return questionId ? <StudentView questionId={questionId} /> : <TeacherView />;
}

export default App;