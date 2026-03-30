import { useState } from "react";
import { askAI } from "@/lib/gemini";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Brain,
  Play,
  Clock,
  Trophy,
  CheckCircle,
  XCircle,
  RotateCcw,
  Target
} from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface QuizResult {
  score: number;
  totalQuestions: number;
  timeSpent: number;
  answers: { questionId: string; selectedAnswer: number; correct: boolean }[];
}

export const QuizGeneratorPage = () => {
  const [currentMode, setCurrentMode] = useState<"generate" | "quiz" | "results">("generate");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: number }>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [timeRemaining] = useState(600);
  const [content, setContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const generateQuiz = async () => {

    if (!content.trim()) {
      toast({
        title: "Error",
        description: "Please enter some content to generate quiz from",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {

      const prompt = `
          Generate a quiz from the following study content.

          Create 5 multiple choice questions.

          Return ONLY valid JSON in this format:

          [
          {
            "question": "Question text",
            "options": ["A","B","C","D"],
            "correctAnswer": 0,
            "explanation": "Short explanation"
          }
          ]

          Content:
          ${content}
          `;

      const aiResponse = await askAI(prompt);

      const parsed = JSON.parse(aiResponse);

      const formattedQuestions: Question[] = parsed.map((q: any, index: number) => ({
        id: (index + 1).toString(),
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation
      }));

      setQuestions(formattedQuestions);
      setCurrentMode("quiz");
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});

      toast({
        title: "Quiz Generated!",
        description: `Created ${formattedQuestions.length} questions`
      });

    } catch (error) {

      console.error(error);

      toast({
        title: "Error",
        description: "Failed to generate quiz",
        variant: "destructive"
      });

    }

    setIsGenerating(false);
  };

  const submitQuiz = () => {

    const answers = questions.map(q => ({
      questionId: q.id,
      selectedAnswer: selectedAnswers[q.id] ?? -1,
      correct: selectedAnswers[q.id] === q.correctAnswer
    }));

    const score = answers.filter(a => a.correct).length;

    const result: QuizResult = {
      score,
      totalQuestions: questions.length,
      timeSpent: 600 - timeRemaining,
      answers
    };

    setQuizResult(result);
    setCurrentMode("results");
  };

  const restartQuiz = () => {
    setCurrentMode("generate");
    setQuestions([]);
    setSelectedAnswers({});
    setQuizResult(null);
    setCurrentQuestionIndex(0);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">

      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">

          <div className="flex items-center space-x-4">

            <Link to="/dashboard" className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">StudyAI</h1>
            </Link>

            <div className="h-8 w-px bg-border" />

            <div className="flex items-center space-x-2">
              <Brain className="h-6 w-6 text-accent" />
              <h2 className="text-xl font-semibold">Quiz Generator</h2>
            </div>

          </div>

          <Button variant="outline" asChild>
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>

        </div>
      </header>

      <div className="container mx-auto px-4 py-8">

        {currentMode === "generate" && (
          <div className="max-w-2xl mx-auto space-y-6">

            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-4">AI-Powered Quiz Generator</h1>
              <p className="text-xl text-muted-foreground">
                Transform study notes into interactive quizzes instantly
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Create Your Quiz</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">

                <Textarea
                  placeholder="Paste your study content here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[200px]"
                />

                <div className="grid md:grid-cols-3 gap-4">

                  <Card className="p-3 text-center">
                    <Target className="h-6 w-6 mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">5 Questions</p>
                  </Card>

                  <Card className="p-3 text-center">
                    <Clock className="h-6 w-6 mx-auto mb-2 text-secondary" />
                    <p className="text-sm font-medium">10 Minutes</p>
                  </Card>

                  <Card className="p-3 text-center">
                    <Trophy className="h-6 w-6 mx-auto mb-2 text-accent" />
                    <p className="text-sm font-medium">Instant Results</p>
                  </Card>

                </div>

                <Button
                  onClick={generateQuiz}
                  disabled={!content.trim() || isGenerating}
                  className="w-full"
                  size="lg"
                >
                  {isGenerating ? "Generating Quiz..." : "Generate Quiz"}
                </Button>

              </CardContent>
            </Card>

          </div>
        )}

        {currentMode === "quiz" && currentQuestion && (
          <div className="max-w-2xl mx-auto space-y-6">

            <Card>
              <CardContent className="p-4">
                <Badge>
                  Question {currentQuestionIndex + 1} / {questions.length}
                </Badge>
                <Progress value={progress} className="h-2 mt-2" />
              </CardContent>
            </Card>

            <Card>

              <CardHeader>
                <CardTitle>{currentQuestion.question}</CardTitle>
              </CardHeader>

              <CardContent>

                <RadioGroup
                  value={selectedAnswers[currentQuestion.id]?.toString()}
                  onValueChange={(value) =>
                    setSelectedAnswers(prev => ({
                      ...prev,
                      [currentQuestion.id]: parseInt(value)
                    }))
                  }
                >

                  {currentQuestion.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <RadioGroupItem value={index.toString()} id={`opt-${index}`} />
                      <Label htmlFor={`opt-${index}`}>{option}</Label>
                    </div>
                  ))}

                </RadioGroup>

                <div className="flex justify-between mt-6">

                  <Button
                    variant="outline"
                    onClick={() => setCurrentQuestionIndex(i => Math.max(0, i - 1))}
                    disabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </Button>

                  {currentQuestionIndex === questions.length - 1 ? (
                    <Button onClick={submitQuiz}>Submit Quiz</Button>
                  ) : (
                    <Button onClick={() => setCurrentQuestionIndex(i => i + 1)}>
                      Next
                    </Button>
                  )}

                </div>

              </CardContent>
            </Card>

          </div>
        )}

        {currentMode === "results" && quizResult && (
          <div className="max-w-2xl mx-auto space-y-6">

            <Card>
              <CardContent className="p-8 text-center">
                <Trophy className="h-16 w-16 mx-auto mb-4" />
                <h1 className="text-3xl font-bold mb-2">Quiz Completed!</h1>
                <p>You scored {quizResult.score} / {quizResult.totalQuestions}</p>
              </CardContent>
            </Card>

            <Button onClick={restartQuiz} variant="outline">
              <RotateCcw className="h-4 w-4 mr-2" />
              Create New Quiz
            </Button>

          </div>
        )}

      </div>

    </div>
  );
};

