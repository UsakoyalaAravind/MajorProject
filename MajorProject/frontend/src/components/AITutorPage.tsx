import { useState } from "react";
import { askAI } from "@/lib/gemini";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Sparkles } from "lucide-react";

import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export const AITutorPage = () => {

  const { toast } = useToast();

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const askTutor = async () => {

    const notes = localStorage.getItem("study_notes");

    if (!notes) {
      toast({
        title: "No Notes Found",
        description: "Upload notes first in the Summarizer page",
        variant: "destructive"
      });
      return;
    }

    if (!question.trim()) {
      toast({
        title: "Enter a question",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    const prompt = `
You are an AI study tutor.

Answer the student's question using the study notes below.

STUDY NOTES:
${notes.substring(0, 6000)}

QUESTION:
${question}

Explain clearly for learning.
`;

    try {

      const result = await askAI(prompt);

      setAnswer(result);

      toast({
        title: "Answer Generated"
      });

    } catch {

      toast({
        title: "AI failed",
        variant: "destructive"
      });

    }

    setLoading(false);
  };

  return (

    <div className="min-h-screen bg-background">

      {/* Header */}

      <header className="border-b bg-card/50">

        <div className="container mx-auto px-4 py-4 flex justify-between">

          <div className="flex items-center gap-2">

            <Brain className="h-8 w-8 text-primary" />

            <h1 className="text-2xl font-bold">
              StudyAI Tutor
            </h1>

          </div>

          <Button variant="outline" asChild>

            <Link to="/dashboard">
              Dashboard
            </Link>

          </Button>

        </div>

      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">

        {/* Ask Question */}

        <Card>

          <CardHeader>

            <CardTitle>
              Ask a Question from Your Notes
            </CardTitle>

          </CardHeader>

          <CardContent className="space-y-4">

            <Textarea
              placeholder="Ask something from your uploaded notes..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="min-h-[120px]"
            />

            <Button
              onClick={askTutor}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                "Thinking..."
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Ask AI Tutor
                </>
              )}
            </Button>

          </CardContent>

        </Card>

        {/* Answer */}

        {answer && (

          <Card>

            <CardHeader>

              <CardTitle>
                AI Tutor Answer
              </CardTitle>

            </CardHeader>

            <CardContent>

              <p className="leading-relaxed whitespace-pre-wrap">
                {answer}
              </p>

            </CardContent>

          </Card>

        )}

      </div>

    </div>

  );
};
