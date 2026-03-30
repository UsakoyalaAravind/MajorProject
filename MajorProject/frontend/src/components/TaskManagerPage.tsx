import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ClipboardList, Plus, Calendar as CalendarIcon, Clock, CheckCircle, AlertCircle, Brain } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { supabase } from "@/lib/supabase";

interface Task {
  id: string;
  title: string;
  subject: string;
  priority: string;
  status: string;
  description?: string;
  due_date?: string;
}

export const TaskManagerPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    subject: "",
    priority: "medium",
    description: "",
    dueDate: new Date()
  });

  const { toast } = useToast();

  // Fetch tasks from database
  const fetchTasks = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setTasks(data);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add task
  const addTask = async () => {
    if (!newTask.title || !newTask.subject) {
      toast({
        title: "Error",
        description: "Please fill required fields",
        variant: "destructive"
      });
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("tasks").insert([
      {
        title: newTask.title,
        subject: newTask.subject,
        priority: newTask.priority,
        description: newTask.description,
        status: "todo",
        due_date: newTask.dueDate,
        user_id: user?.id
      }
    ]);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
      return;
    }

    fetchTasks();

    setNewTask({
      title: "",
      subject: "",
      priority: "medium",
      description: "",
      dueDate: new Date()
    });

    setIsDialogOpen(false);

    toast({
      title: "Task Added",
      description: "Your task has been saved"
    });
  };

  // Update task status
  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", taskId);

    fetchTasks();
  };

  const getPriorityColor = (priority: string) => {
    if (priority === "high") return "bg-red-500/20 text-red-700";
    if (priority === "medium") return "bg-yellow-500/20 text-yellow-700";
    return "bg-green-500/20 text-green-700";
  };

  const getStatusIcon = (status: string) => {
    if (status === "done") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "inprogress") return <Clock className="h-4 w-4 text-yellow-500" />;
    return <AlertCircle className="h-4 w-4 text-red-500" />;
  };

  return (
    <div className="min-h-screen bg-background">

      {/* HEADER */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">StudyAI</h1>
          </Link>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">

                <Input
                  placeholder="Task title"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                />

                <Input
                  placeholder="Subject"
                  value={newTask.subject}
                  onChange={(e) =>
                    setNewTask({ ...newTask, subject: e.target.value })
                  }
                />

                <Input
                  placeholder="Description"
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                />

                <Select
                  value={newTask.priority}
                  onValueChange={(value) =>
                    setNewTask({ ...newTask, priority: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(newTask.dueDate, "PPP")}
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent>
                    <Calendar
                      mode="single"
                      selected={newTask.dueDate}
                      onSelect={(date) =>
                        date &&
                        setNewTask({ ...newTask, dueDate: date })
                      }
                    />
                  </PopoverContent>
                </Popover>

                <Button onClick={addTask} className="w-full">
                  Create Task
                </Button>

              </div>
            </DialogContent>
          </Dialog>

        </div>
      </header>

      {/* TASK LIST */}
      <div className="container mx-auto px-4 py-8 space-y-4">

        {tasks.map((task) => (
          <Card key={task.id}>
            <CardContent className="p-4 flex justify-between">

              <div>
                <div className="flex items-center space-x-2 mb-1">
                  {getStatusIcon(task.status)}
                  <h3 className="font-semibold">{task.title}</h3>
                  <Badge className={getPriorityColor(task.priority)}>
                    {task.priority}
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground">
                  {task.subject}
                </p>

                {task.description && (
                  <p className="text-sm text-muted-foreground">
                    {task.description}
                  </p>
                )}

                {task.due_date && (
                  <p className="text-xs text-muted-foreground">
                    Due: {format(new Date(task.due_date), "PPP")}
                  </p>
                )}
              </div>

              <div className="flex space-x-2">

                {task.status !== "todo" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateTaskStatus(task.id, "todo")}
                  >
                    To Do
                  </Button>
                )}

                {task.status !== "inprogress" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateTaskStatus(task.id, "inprogress")}
                  >
                    In Progress
                  </Button>
                )}

                {task.status !== "done" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateTaskStatus(task.id, "done")}
                  >
                    Done
                  </Button>
                )}

              </div>

            </CardContent>
          </Card>
        ))}

      </div>

    </div>
  );
};