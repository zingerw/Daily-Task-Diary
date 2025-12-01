"use client";

import { useMemo, useState, useEffect } from "react";

type ViewDate = {
  year: number;
  month: number; // 0-11
  day: number; // 1-31
};

type Todo = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueTime?: string; // HH:MM
};

type DiaryEntry = {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
};

function formatISO(d: Date) {
  return d.toISOString().slice(0, 10);
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const today = useMemo(() => startOfDay(new Date()), []);
  const [selected, setSelected] = useState<Date>(today);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isAddingTodo, setIsAddingTodo] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [newTodo, setNewTodo] = useState({ title: "", description: "", dueTime: "" });
  const [editTodo, setEditTodo] = useState({ title: "", description: "", dueTime: "" });
  
  // Diary state
  const [diaryEntries, setDiaryEntries] = useState<Record<string, DiaryEntry>>({});
  const [isEditingDiary, setIsEditingDiary] = useState(false);
  const [diaryContent, setDiaryContent] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-slate-100">
        <div className="animate-pulse">
          <div className="h-20 bg-slate-800/40 border-b border-white/10"></div>
          <div className="mx-auto max-w-6xl px-6 py-8">
            <div className="h-8 w-48 bg-slate-800/60 rounded mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-slate-900/50 border border-white/10 rounded-2xl"></div>
              <div className="h-96 bg-slate-900/50 border border-white/10 rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const iso = formatISO(selected);
  const weekday = selected.toLocaleDateString(undefined, { weekday: "long" });
  const monthLabel = selected.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  function addDays(base: Date, delta: number) {
    const d = new Date(base);
    d.setDate(d.getDate() + delta);
    return startOfDay(d);
  }

  function onPrevDay() {
    setSelected((d) => addDays(d, -1));
  }

  function onNextDay() {
    setSelected((d) => addDays(d, 1));
  }

  function onToday() {
    setSelected(today);
  }

  function onPickDate(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    if (!value) return;
    const parts = value.split("-").map((n) => Number(n));
    if (parts.length === 3) {
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      setSelected(startOfDay(d));
    }
  }

  function handleAddTodo() {
    if (!newTodo.title.trim()) return;
    const todo: Todo = {
      id: crypto.randomUUID(),
      title: newTodo.title.trim(),
      description: newTodo.description.trim() || undefined,
      completed: false,
      dueTime: newTodo.dueTime || undefined,
    };
    setTodos([...todos, todo]);
    setNewTodo({ title: "", description: "", dueTime: "" });
    setIsAddingTodo(false);
  }

  function handleDeleteTodo(id: string) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  function handleToggleComplete(id: string) {
    setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function handleStartEdit(todo: Todo) {
    setEditingTodoId(todo.id);
    setEditTodo({
      title: todo.title,
      description: todo.description || "",
      dueTime: todo.dueTime || "",
    });
  }

  function handleSaveEdit() {
    if (!editTodo.title.trim()) return;
    setTodos(
      todos.map((t) =>
        t.id === editingTodoId
          ? {
              ...t,
              title: editTodo.title.trim(),
              description: editTodo.description.trim() || undefined,
              dueTime: editTodo.dueTime || undefined,
            }
          : t
      )
    );
    setEditingTodoId(null);
    setEditTodo({ title: "", description: "", dueTime: "" });
  }

  function handleCancelEdit() {
    setEditingTodoId(null);
    setEditTodo({ title: "", description: "", dueTime: "" });
  }

  function handleMoveTodo(id: string, direction: "up" | "down") {
    const index = todos.findIndex((t) => t.id === id);
    if (index === -1) return;
    const newTodos = [...todos];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= todos.length) return;
    [newTodos[index], newTodos[targetIndex]] = [newTodos[targetIndex], newTodos[index]];
    setTodos(newTodos);
  }

  // Diary functions
  function handleStartEditDiary() {
    const existingEntry = diaryEntries[iso];
    setIsEditingDiary(true);
    setDiaryContent(existingEntry?.content || "");
  }

  function handleSaveDiary() {
    if (!diaryContent.trim()) {
      // If empty, delete the entry
      const newEntries = { ...diaryEntries };
      delete newEntries[iso];
      setDiaryEntries(newEntries);
    } else {
      const now = new Date();
      const entry: DiaryEntry = {
        id: crypto.randomUUID(),
        content: diaryContent.trim(),
        createdAt: diaryEntries[iso]?.createdAt || now,
        updatedAt: now,
      };
      setDiaryEntries({ ...diaryEntries, [iso]: entry });
    }
    setIsEditingDiary(false);
    setDiaryContent("");
  }

  function handleCancelDiary() {
    setIsEditingDiary(false);
    setDiaryContent("");
  }

  function handleDeleteDiary() {
    const newEntries = { ...diaryEntries };
    delete newEntries[iso];
    setDiaryEntries(newEntries);
  }

  const dateInputValue = formatISO(selected);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 backdrop-blur-xl bg-slate-900/40 border-b border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-400 shadow-lg shadow-indigo-900/30 flex items-center justify-center font-bold">
              TD
            </div>
            <div>
              <div className="text-sm uppercase tracking-widest text-slate-300">
                Daily Planner
              </div>
              <div className="text-xl font-semibold">{monthLabel}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onPrevDay}
              className="group inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5 transition"
              aria-label="Previous day"
            >
              <span className="i lucide-chevron-left" />
              Prev
            </button>
            <button
              onClick={onToday}
              className="inline-flex items-center gap-2 rounded-lg bg-white text-slate-900 px-3 py-2 text-sm font-medium hover:bg-white/90 transition"
            >
              Today
            </button>
            <button
              onClick={onNextDay}
              className="group inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5 transition"
              aria-label="Next day"
            >
              Next
              <span className="i lucide-chevron-right" />
            </button>

            <div className="h-6 w-px bg-white/10 mx-2" />

            <label className="inline-flex items-center gap-2 text-sm text-slate-300">
              <span className="hidden sm:inline">Go to</span>
              <input
                type="date"
                value={dateInputValue}
                onChange={onPickDate}
                className="rounded-md bg-slate-800/60 border border-white/10 px-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/40"
              />
            </label>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/60 border border-white/10 px-4 py-2">
            <span className="text-xs uppercase tracking-widest text-slate-400">
              Selected Day
            </span>
            <span className="text-sm font-medium">{weekday}</span>
            <span className="text-sm text-slate-400">•</span>
            <span className="text-sm">{iso}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* To-dos column */}
          <section className="rounded-2xl bg-slate-900/50 border border-white/10 shadow-xl shadow-black/20">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">To-dos</h2>
                <p className="text-sm text-slate-400">
                  Tasks planned for this day
                </p>
              </div>
              <button
                onClick={() => setIsAddingTodo(true)}
                className="rounded-lg bg-sky-500/90 hover:bg-sky-400 text-white px-3 py-2 text-sm transition"
              >
                Add Task
              </button>
            </div>

            <div className="p-5">
              {isAddingTodo && (
                <div className="mb-4 p-4 rounded-xl bg-slate-800/50 border border-white/10">
                  <input
                    type="text"
                    placeholder="Task title"
                    value={newTodo.title}
                    onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                    className="w-full rounded-md bg-slate-900/60 border border-white/10 px-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/40 mb-2"
                    autoFocus
                  />
                  <textarea
                    placeholder="Description (optional)"
                    value={newTodo.description}
                    onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                    className="w-full rounded-md bg-slate-900/60 border border-white/10 px-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/40 mb-2 resize-none"
                    rows={2}
                  />
                  <input
                    type="time"
                    value={newTodo.dueTime}
                    onChange={(e) => setNewTodo({ ...newTodo, dueTime: e.target.value })}
                    className="w-full rounded-md bg-slate-900/60 border border-white/10 px-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/40 mb-3"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddTodo}
                      className="rounded-lg bg-sky-500/90 hover:bg-sky-400 text-white px-3 py-2 text-sm transition"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setIsAddingTodo(false);
                        setNewTodo({ title: "", description: "", dueTime: "" });
                      }}
                      className="rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {todos.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-slate-400">
                  No tasks yet for {iso}. Add your first task to get started.
                </div>
              ) : (
                <div className="space-y-2">
                  {todos.map((todo, index) => (
                    <div
                      key={todo.id}
                      className={`rounded-lg border p-3 transition-all ${
                        todo.completed
                          ? "bg-slate-800/30 border-white/5 opacity-60"
                          : "bg-slate-800/50 border-white/10"
                      }`}
                    >
                      {editingTodoId === todo.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editTodo.title}
                            onChange={(e) => setEditTodo({ ...editTodo, title: e.target.value })}
                            className="w-full rounded-md bg-slate-900/60 border border-white/10 px-2 py-1 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/40"
                            autoFocus
                          />
                          <textarea
                            value={editTodo.description}
                            onChange={(e) => setEditTodo({ ...editTodo, description: e.target.value })}
                            className="w-full rounded-md bg-slate-900/60 border border-white/10 px-2 py-1 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/40 resize-none"
                            rows={2}
                          />
                          <input
                            type="time"
                            value={editTodo.dueTime}
                            onChange={(e) => setEditTodo({ ...editTodo, dueTime: e.target.value })}
                            className="w-full rounded-md bg-slate-900/60 border border-white/10 px-2 py-1 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400/40"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={handleSaveEdit}
                              className="rounded-lg bg-sky-500/90 hover:bg-sky-400 text-white px-2 py-1 text-xs transition"
                            >
                              Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="rounded-lg border border-white/10 px-2 py-1 text-xs hover:bg-white/5 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => handleToggleComplete(todo.id)}
                            className={`mt-1 h-4 w-4 rounded border-2 flex-shrink-0 transition-colors ${
                              todo.completed
                                ? "bg-sky-500 border-sky-500"
                                : "border-white/20 hover:border-white/40"
                            }`}
                            aria-label={todo.completed ? "Mark incomplete" : "Mark complete"}
                          >
                            {todo.completed && (
                              <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className={`font-medium ${todo.completed ? "line-through text-slate-500" : "text-slate-100"}`}>
                              {todo.title}
                            </div>
                            {todo.description && (
                              <div className={`text-sm mt-1 ${todo.completed ? "text-slate-500" : "text-slate-400"}`}>
                                {todo.description}
                              </div>
                            )}
                            {todo.dueTime && (
                              <div className="text-xs text-slate-500 mt-1">
                                Due at {todo.dueTime}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {index > 0 && (
                              <button
                                onClick={() => handleMoveTodo(todo.id, "up")}
                                className="p-1 rounded hover:bg-white/5 transition"
                                aria-label="Move up"
                              >
                                <span className="i lucide-chevron-up text-xs" />
                              </button>
                            )}
                            {index < todos.length - 1 && (
                              <button
                                onClick={() => handleMoveTodo(todo.id, "down")}
                                className="p-1 rounded hover:bg-white/5 transition"
                                aria-label="Move down"
                              >
                                <span className="i lucide-chevron-down text-xs" />
                              </button>
                            )}
                            <button
                              onClick={() => handleStartEdit(todo)}
                              className="p-1 rounded hover:bg-white/5 transition"
                              aria-label="Edit"
                            >
                              <span className="i lucide-edit-2 text-xs" />
                            </button>
                            <button
                              onClick={() => handleDeleteTodo(todo.id)}
                              className="p-1 rounded hover:bg-red-500/20 transition text-red-400"
                              aria-label="Delete"
                            >
                              <span className="i lucide-trash-2 text-xs" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Diary column */}
          <section className="rounded-2xl bg-slate-900/50 border border-white/10 shadow-xl shadow-black/20">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Diary</h2>
                <p className="text-sm text-slate-400">
                  Capture notes and reflections
                </p>
              </div>
              {!isEditingDiary && (
                <button
                  onClick={handleStartEditDiary}
                  className="rounded-lg bg-violet-500/90 hover:bg-violet-400 text-white px-3 py-2 text-sm transition"
                >
                  {diaryEntries[iso] ? "Edit Entry" : "Write Entry"}
                </button>
              )}
            </div>

            <div className="p-5">
              {isEditingDiary ? (
                <div className="space-y-3">
                  <textarea
                    value={diaryContent}
                    onChange={(e) => setDiaryContent(e.target.value)}
                    placeholder="Write your thoughts, reflections, or notes for this day..."
                    className="w-full h-64 rounded-md bg-slate-800/60 border border-white/10 px-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400/40 focus:border-violet-400/40 resize-none"
                    autoFocus
                  />
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-500">
                      {diaryEntries[iso] && (
                        <span>
                          Last updated: {diaryEntries[iso].updatedAt.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveDiary}
                        className="rounded-lg bg-violet-500/90 hover:bg-violet-400 text-white px-3 py-2 text-sm transition"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelDiary}
                        className="rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ) : diaryEntries[iso] ? (
                <div className="space-y-3">
                  <div className="prose prose-invert prose-sm max-w-none">
                    <div className="whitespace-pre-wrap text-slate-200 leading-relaxed">
                      {diaryEntries[iso].content}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="text-xs text-slate-500">
                      Created: {diaryEntries[iso].createdAt.toLocaleString()}
                      {diaryEntries[iso].updatedAt.getTime() !== diaryEntries[iso].createdAt.getTime() && (
                        <span className="ml-3">
                          Updated: {diaryEntries[iso].updatedAt.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleStartEditDiary}
                        className="rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5 transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={handleDeleteDiary}
                        className="rounded-lg border border-red-500/20 text-red-400 px-3 py-2 text-sm hover:bg-red-500/10 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-slate-400">
                  No diary entry for {iso}. Click "Write Entry" to begin.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-slate-400">
        <div className="flex items-center justify-between border-t border-white/10 pt-6">
          <span>Made with Next.js and Tailwind</span>
          <div className="flex items-center gap-3">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400/80" />
            <span>Local Only • Diary Step</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
