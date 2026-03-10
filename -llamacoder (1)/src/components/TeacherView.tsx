import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Textarea } from '../components/ui/textarea';
import { Plus, Copy, Trash2, BarChart3, Users, Clock } from 'lucide-react';
import { Question } from '../types';
import { getAllQuestions, addQuestion, deleteQuestion, getAnswersByQuestionId } from '../utils/storage';

export default function TeacherView() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [copied, setCopied] = useState(false);

  // Create question form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'multiple-choice' | 'true-false' | 'open-ended'>('multiple-choice');
  const [options, setOptions] = useState(['', '']);
  const [correctAnswer, setCorrectAnswer] = useState('');

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = () => {
    setQuestions(getAllQuestions());
  };

  const handleCreateQuestion = () => {
    if (!title.trim()) return;

    const questionData: Omit<Question, 'id' | 'createdAt'> = {
      title: title.trim(),
      type,
    };

    if (type === 'multiple-choice') {
      questionData.options = options.filter(o => o.trim());
      questionData.correctAnswer = correctAnswer;
    } else if (type === 'true-false') {
      questionData.correctAnswer = correctAnswer;
    }

    addQuestion(questionData);
    resetForm();
    loadQuestions();
    setShowCreateForm(false);
  };

  const resetForm = () => {
    setTitle('');
    setType('multiple-choice');
    setOptions(['', '']);
    setCorrectAnswer('');
  };

  const handleCopyLink = (questionId: string) => {
    const link = `${window.location.origin}${window.location.pathname}?quiz=${questionId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteQuestion = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا السؤال؟')) {
      deleteQuestion(id);
      loadQuestions();
      if (selectedQuestion?.id === id) {
        setSelectedQuestion(null);
      }
    }
  };

  const updateOptions = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">QuizFlow</h1>
          <p className="text-slate-600">منصة تفاعلية لإنشاء الأسئلة ومتابعة إجابات الطلاب</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Questions List */}
          <div className="lg:col-span-1">
            <Card className="bg-white border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>أسئلتي</span>
                  <Button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    سؤال جديد
                  </Button>
                </CardTitle>
                <CardDescription>
                  {questions.length} سؤال محفوظ
                </CardDescription>
              </CardHeader>
              <CardContent>
                {showCreateForm && (
                  <Card className="mb-4 bg-indigo-50 border-indigo-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">إنشاء سؤال جديد</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label htmlFor="title">عنوان السؤال</Label>
                        <Textarea
                          id="title"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="اكتب سؤالك هنا..."
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label>نوع السؤال</Label>
                        <RadioGroup value={type} onValueChange={(v: any) => setType(v)} className="mt-2">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <RadioGroupItem value="multiple-choice" id="mcq" />
                            <Label htmlFor="mcq">اختيار من متعدد</Label>
                          </div>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <RadioGroupItem value="true-false" id="tf" />
                            <Label htmlFor="tf">صحيح / خطأ</Label>
                          </div>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <RadioGroupItem value="open-ended" id="open" />
                            <Label htmlFor="open">إجابة مفتوحة</Label>
                          </div>
                        </RadioGroup>
                      </div>

                      {type === 'multiple-choice' && (
                        <div className="space-y-2">
                          <Label>الخيارات</Label>
                          {options.map((option, index) => (
                            <div key={index} className="flex gap-2">
                              <Input
                                value={option}
                                onChange={(e) => updateOptions(index, e.target.value)}
                                placeholder={`الخيار ${index + 1}`}
                              />
                              {options.length > 2 && (
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => removeOption(index)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          ))}
                          <Button variant="outline" onClick={addOption} className="w-full">
                            <Plus className="w-4 h-4 ml-2" />
                            إضافة خيار
                          </Button>
                        </div>
                      )}

                      {type !== 'open-ended' && (
                        <div>
                          <Label>الإجابة الصحيحة</Label>
                          {type === 'true-false' ? (
                            <RadioGroup value={correctAnswer} onValueChange={setCorrectAnswer} className="mt-2">
                              <div className="flex items-center space-x-2 space-x-reverse">
                                <RadioGroupItem value="true" id="correct-true" />
                                <Label htmlFor="correct-true">صحيح</Label>
                              </div>
                              <div className="flex items-center space-x-2 space-x-reverse">
                                <RadioGroupItem value="false" id="correct-false" />
                                <Label htmlFor="correct-false">خطأ</Label>
                              </div>
                            </RadioGroup>
                          ) : (
                            <RadioGroup value={correctAnswer} onValueChange={setCorrectAnswer} className="mt-2">
                              {options.filter(o => o.trim()).map((option, index) => (
                                <div key={index} className="flex items-center space-x-2 space-x-reverse">
                                  <RadioGroupItem value={option} id={`correct-${index}`} />
                                  <Label htmlFor={`correct-${index}`}>{option}</Label>
                                </div>
                              ))}
                            </RadioGroup>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button onClick={handleCreateQuestion} className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                          حفظ السؤال
                        </Button>
                        <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                          إلغاء
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-2">
                  {questions.length === 0 ? (
                    <p className="text-center text-slate-500 py-8">
                      لا توجد أسئلة بعد. ابدأ بإنشاء سؤال جديد!
                    </p>
                  ) : (
                    questions.map((question) => (
                      <Card
                        key={question.id}
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          selectedQuestion?.id === question.id ? 'ring-2 ring-indigo-500 bg-indigo-50' : ''
                        }`}
                        onClick={() => setSelectedQuestion(question)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className="font-medium text-slate-900 line-clamp-2">{question.title}</p>
                              <p className="text-sm text-slate-500 mt-1">
                                {question.type === 'multiple-choice' && 'اختيار من متعدد'}
                                {question.type === 'true-false' && 'صحيح / خطأ'}
                                {question.type === 'open-ended' && 'إجابة مفتوحة'}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteQuestion(question.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Question Details & Stats */}
          <div className="lg:col-span-2">
            {selectedQuestion ? (
              <>
                {/* Question Card */}
                <Card className="bg-white border-slate-200 mb-6">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{selectedQuestion.title}</CardTitle>
                        <CardDescription>
                          {selectedQuestion.type === 'multiple-choice' && 'اختيار من متعدد'}
                          {selectedQuestion.type === 'true-false' && 'صحيح / خطأ'}
                          {selectedQuestion.type === 'open-ended' && 'إجابة مفتوحة'}
                        </CardDescription>
                      </div>
                      <Button
                        onClick={() => handleCopyLink(selectedQuestion.id)}
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        <Copy className="w-4 h-4 ml-2" />
                        {copied ? 'تم النسخ!' : 'نسخ الرابط'}
                      </Button>
                    </div>
                  </CardHeader>
                  {selectedQuestion.type === 'multiple-choice' && selectedQuestion.options && (
                    <CardContent>
                      <div className="space-y-2">
                        {selectedQuestion.options.map((option, index) => (
                          <div
                            key={index}
                            className={`p-3 rounded-lg border-2 ${
                              option === selectedQuestion.correctAnswer
                                ? 'border-emerald-500 bg-emerald-50'
                                : 'border-slate-200'
                            }`}
                          >
                            <span className="font-medium">{option}</span>
                            {option === selectedQuestion.correctAnswer && (
                              <span className="mr-2 text-emerald-600 text-sm">(الإجابة الصحيحة)</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  )}
                  {selectedQuestion.type === 'true-false' && (
                    <CardContent>
                      <div className="flex gap-4">
                        <div
                          className={`flex-1 p-4 rounded-lg border-2 text-center ${
                            selectedQuestion.correctAnswer === 'true'
                              ? 'border-emerald-500 bg-emerald-50'
                              : 'border-slate-200'
                          }`}
                        >
                          <span className="font-bold text-lg">صحيح</span>
                          {selectedQuestion.correctAnswer === 'true' && (
                            <span className="block text-emerald-600 text-sm mt-1">الإجابة الصحيحة</span>
                          )}
                        </div>
                        <div
                          className={`flex-1 p-4 rounded-lg border-2 text-center ${
                            selectedQuestion.correctAnswer === 'false'
                              ? 'border-emerald-500 bg-emerald-50'
                              : 'border-slate-200'
                          }`}
                        >
                          <span className="font-bold text-lg">خطأ</span>
                          {selectedQuestion.correctAnswer === 'false' && (
                            <span className="block text-emerald-600 text-sm mt-1">الإجابة الصحيحة</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>

                {/* Statistics */}
                <QuestionStats question={selectedQuestion} />
              </>
            ) : (
              <Card className="bg-white border-slate-200">
                <CardContent className="p-12 text-center">
                  <BarChart3 className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                  <h3 className="text-xl font-semibold text-slate-700 mb-2">اختر سؤالاً لعرض الإحصاءات</h3>
                  <p className="text-slate-500">انقر على أي سؤال من القائمة لعرض التفاصيل والإحصاءات</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function QuestionStats({ question }: { question: Question }) {
  const [answers, setAnswers] = useState<any[]>([]);

  useEffect(() => {
    loadAnswers();
    const interval = setInterval(loadAnswers, 2000);
    return () => clearInterval(interval);
  }, [question.id]);

  const loadAnswers = () => {
    setAnswers(getAnswersByQuestionId(question.id));
  };

  const getAnswerCounts = () => {
    const counts: Record<string, number> = {};
    answers.forEach((answer) => {
      counts[answer.answer] = (counts[answer.answer] || 0) + 1;
    });
    return counts;
  };

  const answerCounts = getAnswerCounts();
  const totalAnswers = answers.length;
  const maxCount = Math.max(...Object.values(answerCounts), 1);

  return (
    <Card className="bg-white border-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          الإحصائيات الحية
        </CardTitle>
        <CardDescription className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {totalAnswers} مشارك
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            يتم التحديث تلقائياً
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {question.type === 'open-ended' ? (
          <div className="space-y-3">
            {answers.length === 0 ? (
              <p className="text-center text-slate-500 py-8">لم تصل أي إجابات بعد</p>
            ) : (
              answers.map((answer) => (
                <div key={answer.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-900">{answer.studentName}</span>
                    <span className="text-sm text-slate-500">
                      {new Date(answer.timestamp).toLocaleTimeString('ar-SA')}
                    </span>
                  </div>
                  <p className="text-slate-700">{answer.answer}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(answerCounts).length === 0 ? (
              <p className="text-center text-slate-500 py-8">لم تصل أي إجابات بعد</p>
            ) : (
              Object.entries(answerCounts).map(([answer, count]) => {
                const percentage = (count / totalAnswers) * 100;
                const height = (count / maxCount) * 100;
                const isCorrect = answer === question.correctAnswer;

                return (
                  <div key={answer} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`font-medium ${isCorrect ? 'text-emerald-700' : 'text-slate-700'}`}>
                        {answer}
                        {isCorrect && <span className="mr-2 text-emerald-600">✓</span>}
                      </span>
                      <span className="text-sm text-slate-500">
                        {count} إجابة ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-8 bg-slate-100 rounded-lg overflow-hidden">
                      <div
                        className={`h-full rounded-lg transition-all duration-500 ${
                          isCorrect ? 'bg-emerald-500' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}