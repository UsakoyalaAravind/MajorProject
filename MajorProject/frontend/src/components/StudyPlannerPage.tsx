import { useState } from "react";
import { askAI } from "@/lib/gemini";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Sparkles, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const StudyPlannerPage = () => {
  const [content, setContent] = useState("");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);

  const { toast } = useToast();

  const generatePlan = async () => {
    if (!content.trim()) {
      toast({
        title: "Error",
        description: "Enter syllabus or topics first",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const prompt = `
Create a 7 day study plan for a student based on this syllabus.

Give daily tasks.

Syllabus:
${content}
`;

      const result = await askAI(prompt);

      setPlan(result);

      toast({
        title: "Study Plan Generated",
        description: "Your AI study schedule is ready",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate study plan",
        variant: "destructive",
      });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">StudyAI</h1>
          </div>

          <Button variant="outline" asChild>
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2">AI Study Planner</h1>
          <p className="text-muted-foreground">
            Generate a smart study schedule from your syllabus
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Enter Topics or Syllabus</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste syllabus or topics..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[200px]"
            />

            <Button
              onClick={generatePlan}
              disabled={!content.trim() || loading}
              className="w-full"
            >
              {loading ? (
                "Generating..."
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Study Plan
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {plan && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Generated Study Plan
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="prose max-w-none dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {plan}
                </ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};