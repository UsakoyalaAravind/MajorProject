import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MessageSquare, Send, Bot, User, Brain, History, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { askAI } from "@/lib/gemini";
import { supabase } from "@/lib/supabase";
import ReactMarkdown from "react-markdown";
interface Message {
  id: string;
  content: string;
  sender: "user" | "bot";
  timestamp: Date;
}

const savedQuestions = [
  { id: 1, question: "Explain Newton's second law", subject: "Physics" },
  { id: 2, question: "What is photosynthesis?", subject: "Biology" },
  { id: 3, question: "Solve: 2x + 5 = 15", subject: "Math" },
  { id: 4, question: "Define machine learning", subject: "Computer Science" }
];

export const ChatbotPage = () => {

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content:
        "Hello! I'm your AI Study Assistant. Ask me anything related to your studies.",
      sender: "bot",
      timestamp: new Date()
    }
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: "user",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    const question = input;

    setInput("");
    setIsLoading(true);

    try {

      // Ask Gemini AI
      const aiReply = await askAI(question);

      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: aiReply,
        sender: "bot",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botResponse]);

      // Save conversation in Supabase
      const { data: { user } } = await supabase.auth.getUser();

      await supabase.from("chats").insert([
        {
          user_id: user?.id,
          message: question,
          response: aiReply
        }
      ]);

    } catch (error) {

      console.error(error);

      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        content: "Something went wrong. Please try again.",
        sender: "bot",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);

    }

    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-background">

      {/* Header */}

      <header className="border-b bg-card/50 backdrop-blur-sm">

        <div className="container mx-auto px-4 py-4 flex items-center justify-between">

          <div className="flex items-center space-x-4">

            <Link to="/dashboard" className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">StudyAI</h1>
            </Link>

            <Separator orientation="vertical" className="h-8" />

            <div className="flex items-center space-x-2">
              <MessageSquare className="h-6 w-6 text-accent" />
              <h2 className="text-xl font-semibold">Study Assistant</h2>
            </div>

          </div>

          <Button variant="outline" asChild>
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>

        </div>

      </header>

      <div className="container mx-auto px-4 py-6 flex gap-6 h-[calc(100vh-120px)]">

        {/* Sidebar */}

        <div className="w-80 space-y-4">

          <Card className="shadow-card gradient-card border-0">

            <CardHeader>

              <CardTitle className="flex items-center space-x-2">
                <History className="h-5 w-5" />
                <span>Saved Questions</span>
              </CardTitle>

            </CardHeader>

            <CardContent className="space-y-3">

              {savedQuestions.map((item) => (

                <div
                  key={item.id}
                  className="p-3 rounded-lg bg-muted/50 hover:bg-muted cursor-pointer"
                  onClick={() => setInput(item.question)}
                >

                  <p className="text-sm font-medium mb-1">{item.question}</p>
                  <p className="text-xs text-muted-foreground">{item.subject}</p>

                </div>

              ))}

            </CardContent>

          </Card>

          <Card className="shadow-card gradient-accent border-0">

            <CardContent className="p-6">

              <div className="flex items-center space-x-3">

                <Sparkles className="h-8 w-8" />

                <div>
                  <h3 className="font-bold">AI Powered Help</h3>
                  <p className="text-sm opacity-90">
                    Get instant academic explanations
                  </p>
                </div>

              </div>

            </CardContent>

          </Card>

        </div>

        {/* Chat Area */}

        <div className="flex-1 flex flex-col">

          <Card className="flex-1 shadow-card gradient-card border-0 flex flex-col">

            <CardHeader>

              <CardTitle className="flex items-center space-x-2">
                <Bot className="h-6 w-6 text-primary" />
                <span>AI Study Assistant</span>
              </CardTitle>

            </CardHeader>

            <CardContent className="flex-1 flex flex-col">

              <ScrollArea className="flex-1 pr-4">

                <div className="space-y-4">

                  {messages.map((message) => (

                    <div
                      key={message.id}
                      className={`flex items-start space-x-3 ${
                        message.sender === "user"
                          ? "flex-row-reverse space-x-reverse"
                          : ""
                      }`}
                    >

                      <div className="p-2 rounded-lg bg-muted">

                        {message.sender === "user" ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}

                      </div>

                      <div className="flex-1">

                        <div className="inline-block p-4 rounded-lg bg-muted max-w-[80%]">
                          <div className="text-sm prose max-w-none">
                            <ReactMarkdown>
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground mt-1">
                          {message.timestamp.toLocaleTimeString()}
                        </p>

                      </div>

                    </div>

                  ))}

                  {isLoading && (
                    <p className="text-sm text-muted-foreground">
                      AI is thinking...
                    </p>
                  )}

                </div>

              </ScrollArea>

              <div className="mt-4 flex space-x-2">

                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask any academic question..."
                  className="flex-1"
                />

                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isLoading}
                >
                  <Send className="h-4 w-4" />
                </Button>

              </div>

            </CardContent>

          </Card>

        </div>

      </div>

    </div>
  );
};