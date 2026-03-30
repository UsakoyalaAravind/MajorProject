import { useState } from "react";
import { askAI } from "@/lib/gemini";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Sparkles, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface Flashcard {
  question: string;
  answer: string;
}

export const FlashcardsPage = () => {

  const [content, setContent] = useState("");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const { toast } = useToast();

  const generateFlashcards = async () => {

    if (!content.trim()) {
      toast({
        title: "Error",
        description: "Please enter some study content",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {

      const prompt = `
Generate study flashcards from the following content.

Return ONLY valid JSON in this format:

[
 { "question": "Question here", "answer": "Answer here" }
]

Content:
${content}
`;

      const response = await askAI(prompt);

      // Extract JSON safely
      const jsonMatch = response.match(/\[[\s\S]*\]/);

      if (!jsonMatch) {
        throw new Error("Invalid AI response format");
      }

      const parsed: Flashcard[] = JSON.parse(jsonMatch[0]);

      setFlashcards(parsed);
      setCurrentCard(0);
      setShowAnswer(false);

      toast({
        title: "Flashcards Generated",
        description: `${parsed.length} flashcards created`
      });

    } catch (error) {

      console.error(error);

      toast({
        title: "Error",
        description: "Failed to generate flashcards",
        variant: "destructive"
      });

    }

    setIsGenerating(false);
  };

  const nextCard = () => {
    setShowAnswer(false);
    setCurrentCard((prev) => (prev + 1) % flashcards.length);
  };

  return (
    <div className="min-h-screen bg-background">

      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">

          <div className="flex items-center space-x-3">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">StudyAI</h1>
          </div>

          <Button variant="outline" asChild>
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>

        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">

        {/* Title */}
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2">
            AI Flashcards Generator
          </h1>
          <p className="text-muted-foreground">
            Turn your study notes into interactive flashcards instantly
          </p>
        </div>

        {/* Input Card */}
        <Card>
          <CardHeader>
            <CardTitle>Enter Study Content</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">

            <Textarea
              placeholder="Paste your study notes here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[200px]"
            />

            <Button
              onClick={generateFlashcards}
              disabled={!content.trim() || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                "Generating..."
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Flashcards
                </>
              )}
            </Button>

          </CardContent>
        </Card>

        {/* Flashcards */}
        {flashcards.length > 0 && (

          <Card className="text-center">

            <CardHeader>
              <CardTitle>
                Flashcard {currentCard + 1} / {flashcards.length}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">

              <div className="p-6 border rounded-lg">

                <p className="text-lg font-medium">
                  {flashcards[currentCard].question}
                </p>

                {showAnswer && (
                  <p className="mt-4 text-primary font-medium">
                    {flashcards[currentCard].answer}
                  </p>
                )}

              </div>

              <div className="flex justify-center gap-4">

                {!showAnswer && (
                  <Button onClick={() => setShowAnswer(true)}>
                    Show Answer
                  </Button>
                )}

                <Button variant="outline" onClick={nextCard}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Next Card
                </Button>

              </div>

            </CardContent>

          </Card>

        )}

      </div>

    </div>
  );
};
