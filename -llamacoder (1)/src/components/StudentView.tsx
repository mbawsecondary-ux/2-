import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Textarea } from '../components/ui/textarea';
import { User, CheckCircle2, Send } from 'lucide-react';
import { Question } from '../types';
import { getQuestionById, addAnswer } from '../utils/storage';

export default function StudentView({ questionId }: { questionId: string }) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [studentName, setStudentName] = useState('');
  const [answer, setAnswer] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuestion();
  }, [questionId]);

  const loadQuestion = () => {
    const q = getQuestionById(questionId);
    setQuestion(q || null);
    setLoading(false);
  };

  const handleJoin = () => {
    if (studentName.trim()) {
      setHasJoined(true);
    }
  };

  const handleSubmit = () => {
    if (question && answer.trim()) {
      addAnswer({
        questionId: question.id,
        studentName: studentName.trim(),
        answer: answer.trim(),
      });
      setHasSubmitted(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">جاري تحميل السؤال...</p>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="bg-white border-slate-200 max-w-md">
          <CardContent className="p-12 text-center">
            <p className="text-slate-500 text-lg">السؤال غير موجود أو تم حذفه</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (hasSubmitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="bg-white border-slate-200 max-w-md">
          <CardContent className="p-12 text-center">
            <CheckCircle2 className="w-20 h-20 mx-auto text-emerald-500 mb-6" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">شكراً لمشاركتك!</h2>
            <p className="text-slate-600">تم إرسال إجابتك بنجاح</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasJoined) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="bg-white border-slate-200 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-indigo-600" />
            </div>
            <CardTitle className="text-2xl">مرحباً بك!</CardTitle>
            <CardDescription>أدخل اسمك للبدء بالإجابة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">اسمك</Label>
              <Input
                id="name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="اكتب اسمك هنا..."
                className="mt-1 text-lg"
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              />
            </div>
            <Button
              onClick={handleJoin}
              disabled={!studentName.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-lg py-6"
            >
              ابدأ الإجابة
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto">
        <Card className="bg-white border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <CardTitle className="text-xl">{question.title}</CardTitle>
              <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                {studentName}
              </span>
            </div>
            <CardDescription>
              {question.type === 'multiple-choice' && 'اختر الإجابة الصحيحة من الخيارات أدناه'}
              {question.type === 'true-false' && 'اختر صحيح أو خطأ'}
              {question.type === 'open-ended' && 'اكتب إجابتك في المكان المخصص'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {question.type === 'multiple-choice' && question.options && (
              <RadioGroup value={answer} onValueChange={setAnswer}>
                {question.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2 space-x-reverse p-4 border-2 border-slate-200 rounded-lg hover:border-indigo-300 transition-colors cursor-pointer">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-base">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {question.type === 'true-false' && (
              <RadioGroup value={answer} onValueChange={setAnswer}>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`flex items-center justify-center p-6 border-2 rounded-lg cursor-pointer transition-colors ${answer === 'true' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`} onClick={() => setAnswer('true')}>
                    <RadioGroupItem value="true" id="true" className="sr-only" />
                    <Label htmlFor="true" className="cursor-pointer text-xl font-bold">صحيح</Label>
                  </div>
                  <div className={`flex items-center justify-center p-6 border-2 rounded-lg cursor-pointer transition-colors ${answer === 'false' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`} onClick={() => setAnswer('false')}>
                    <RadioGroupItem value="false" id="false" className="sr-only" />
                    <Label htmlFor="false" className="cursor-pointer text-xl font-bold">خطأ</Label>
                  </div>
                </div>
              </RadioGroup>
            )}

            {question.type === 'open-ended' && (
              <div>
                <Label htmlFor="answer" className="text-base">إجابتك</Label>
                <Textarea
                  id="answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="اكتب إجابتك هنا..."
                  className="mt-2 min-h-32 text-base"
                />
              </div>
            )}

            <Button
              onClick={handleSubmit}
              disabled={!answer.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-lg py-6"
            >
              <Send className="w-5 h-5 ml-2" />
              إرسال الإجابة
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}