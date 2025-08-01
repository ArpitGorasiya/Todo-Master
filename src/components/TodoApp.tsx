import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Search,
  Plus,
  Calendar,
  Tag,
  Trash2,
  Edit3,
  Check,
  X,
  GripVertical,
  Clock,
  Target,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: Date;
  category?: string;
}

type FilterType = "all" | "active" | "completed";

const TodoApp: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const editRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
      const parsedTodos = JSON.parse(savedTodos).map((todo: any) => ({
        ...todo,
        createdAt: new Date(todo.createdAt),
        dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
      }));
      setTodos(parsedTodos);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus();
    }
  }, [editingId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditingId(null);
        setEditText("");
      }
      if (e.key === "/" && e.ctrlKey) {
        e.preventDefault();
        document.getElementById("search-input")?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const addTodo = () => {
    if (inputText.trim()) {
      const newTodo: Todo = {
        id: Date.now().toString(),
        text: inputText.trim(),
        completed: false,
        createdAt: new Date(),
        dueDate: newDueDate ? new Date(newDueDate) : undefined,
        category: newCategory || undefined,
      };

      setTodos((prev) => [newTodo, ...prev]);
      setInputText("");
      setNewCategory("");
      setNewDueDate("");
      inputRef.current?.focus();
    }
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const startEdit = (id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = () => {
    if (editingId && editText.trim()) {
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === editingId ? { ...todo, text: editText.trim() } : todo
        )
      );
    }
    setEditingId(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const handleDragStart = (id: string) => {
    setDraggedId(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();

    if (draggedId && draggedId !== targetId) {
      const draggedIndex = todos.findIndex((todo) => todo.id === draggedId);
      const targetIndex = todos.findIndex((todo) => todo.id === targetId);

      const newTodos = [...todos];
      const draggedTodo = newTodos.splice(draggedIndex, 1)[0];
      newTodos.splice(targetIndex, 0, draggedTodo);

      setTodos(newTodos);
    }
    setDraggedId(null);
  };

  const filteredTodos = todos.filter((todo) => {
    const matchesSearch =
      todo.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (todo.category &&
        todo.category.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !todo.completed) ||
      (filter === "completed" && todo.completed);

    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter((t) => t.completed).length,
    active: todos.filter((t) => !t.completed).length,
    overdue: todos.filter(
      (t) => !t.completed && t.dueDate && new Date() > t.dueDate
    ).length,
  };

  const isOverdue = (todo: Todo) => {
    return !todo.completed && todo.dueDate && new Date() > todo.dueDate;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year:
        date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
    });
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-primary bg-clip-text text-transparent mb-2">
            Todo Master
          </h1>
          <p className="text-muted-foreground">
            Transform your thoughts into achievements, one task at a time
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 text-center gradient-card shadow-card">
            <div className="text-2xl font-bold text-primary">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Total</div>
          </Card>
          <Card className="p-4 text-center gradient-card shadow-card">
            <div className="text-2xl font-bold text-todo-pending">
              {stats.active}
            </div>
            <div className="text-sm text-muted-foreground">Active</div>
          </Card>
          <Card className="p-4 text-center gradient-card shadow-card">
            <div className="text-2xl font-bold text-success">
              {stats.completed}
            </div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </Card>
          <Card className="p-4 text-center gradient-card shadow-card">
            <div className="text-2xl font-bold text-destructive">
              {stats.overdue}
            </div>
            <div className="text-sm text-muted-foreground">Overdue</div>
          </Card>
        </div>

        <Card className="p-6 mb-6 gradient-card shadow-card">
          <div className="flex gap-3 mb-4">
            <Input
              ref={inputRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="What needs to be done? ✨"
              className="flex-1 shadow-input border-0 bg-white/80 backdrop-blur-sm text-lg py-6"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addTodo();
                }
              }}
            />
            <Button
              onClick={addTodo}
              className="gradient-primary shadow-button px-8 py-6 text-lg rounded-2xl"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Todo
            </Button>
          </div>

          <div className="flex gap-3 mt-4 animate-slide-in">
            <div className="flex-1">
              <Input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Category (optional)"
                className="shadow-input bg-white/60"
              />
            </div>
            <div className="flex-1">
              <Input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="shadow-input bg-white/60"
              />
            </div>
          </div>
        </Card>

        <Card className="p-4 mb-6 gradient-card shadow-card">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search your todos..."
                className="pl-10 shadow-input bg-white/80 backdrop-blur-sm"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                onClick={() => setFilter("all")}
                className={`${
                  filter === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/80"
                }`}
              >
                All
              </Button>
              <Button
                variant={filter === "active" ? "default" : "outline"}
                onClick={() => setFilter("active")}
                className={`${
                  filter === "active"
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/80"
                }`}
              >
                Active
              </Button>
              <Button
                variant={filter === "completed" ? "default" : "outline"}
                onClick={() => setFilter("completed")}
                className={`${
                  filter === "completed"
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/80"
                }`}
              >
                Done
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <Card className="p-12 text-center gradient-card shadow-card">
              <div className="text-muted-foreground">
                {todos.length === 0 ? (
                  <>
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                      <Target className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-2xl font-semibold mb-2 text-foreground">
                      Ready to be productive?
                    </h3>
                    <p className="text-lg">
                      Add your first todo above and start achieving your goals!
                    </p>
                  </>
                ) : (
                  <>
                    <Search className="h-12 w-12 mx-auto mb-4 text-primary/50" />
                    <p className="text-lg">No todos match your search.</p>
                    <p>Try adjusting your search term or filter.</p>
                  </>
                )}
              </div>
            </Card>
          ) : (
            filteredTodos.map((todo) => (
              <Card
                key={todo.id}
                className={`group p-4 gradient-card shadow-card transition-all duration-200 hover:shadow-lg
                  ${todo.completed ? "opacity-75" : ""} 
                  ${isOverdue(todo) ? "border-l-4 border-destructive" : ""}
                  ${draggedId === todo.id ? "opacity-50" : ""}
                  todo-item-enter`}
                draggable
                onDragStart={() => handleDragStart(todo.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, todo.id)}
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />

                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                      ${
                        todo.completed
                          ? "bg-success border-success text-white"
                          : "border-border hover:border-primary"
                      }`}
                  >
                    {todo.completed && <Check className="h-3 w-3" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    {editingId === todo.id ? (
                      <div className="flex gap-2">
                        <Input
                          ref={editRef}
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="flex-1"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit();
                            if (e.key === "Escape") cancelEdit();
                          }}
                        />
                        <Button
                          size="sm"
                          onClick={saveEdit}
                          className="h-8 w-8 p-0"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={cancelEdit}
                          className="h-8 w-8 p-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p
                          className={`cursor-pointer transition-all ${
                            todo.completed
                              ? "line-through text-muted-foreground"
                              : "text-foreground hover:text-primary"
                          }`}
                          onDoubleClick={() => startEdit(todo.id, todo.text)}
                        >
                          {todo.text}
                        </p>

                        <div className="flex items-center gap-2 text-xs">
                          {todo.category && (
                            <Badge
                              variant="secondary"
                              className="flex items-center gap-1"
                            >
                              <Tag className="h-3 w-3" />
                              {todo.category}
                            </Badge>
                          )}

                          {todo.dueDate && (
                            <Badge
                              variant={
                                isOverdue(todo) ? "destructive" : "outline"
                              }
                              className="flex items-center gap-1"
                            >
                              <Calendar className="h-3 w-3" />
                              {formatDate(todo.dueDate)}
                            </Badge>
                          )}

                          <Badge
                            variant="outline"
                            className="flex items-center gap-1"
                          >
                            <Clock className="h-3 w-3" />
                            {formatDate(todo.createdAt)}
                          </Badge>
                        </div>
                      </div>
                    )}
                  </div>

                  {editingId !== todo.id && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => startEdit(todo.id, todo.text)}
                        className="h-8 w-8 p-0 hover:bg-primary/10"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteTodo(todo.id)}
                        className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoApp;
