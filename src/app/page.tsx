"use client";

import { useEffect, useMemo, useReducer, useState, useTransition } from "react";
import {
  CalendarHeart,
  CheckCircle2,
  Flame,
  Heart,
  Lightbulb,
  ListChecks,
  Moon,
  Sparkles,
  Sunrise,
  Target,
  Timer,
  Wand2
} from "lucide-react";
import clsx from "clsx";

const STORAGE_KEY = "aurora-planner-tasks";

const CATEGORIES = [
  {
    label: "Self-Care",
    value: "Self-Care",
    description: "Rituals that nourish your heart and body.",
    icon: Heart,
    accent: "bg-rose-100 text-rose-600"
  },
  {
    label: "Career Glow",
    value: "Career Growth",
    description: "Steps that champion your ambition and leadership.",
    icon: Lightbulb,
    accent: "bg-amber-100 text-amber-600"
  },
  {
    label: "Wellness",
    value: "Wellness",
    description: "Moments that ground your mind and energy.",
    icon: Flame,
    accent: "bg-emerald-100 text-emerald-600"
  },
  {
    label: "Relationships",
    value: "Relationships",
    description: "Connections with the people who fuel your joy.",
    icon: CalendarHeart,
    accent: "bg-sky-100 text-sky-600"
  },
  {
    label: "Learning",
    value: "Learning",
    description: "Curiosity-led discoveries and new skills.",
    icon: Target,
    accent: "bg-indigo-100 text-indigo-600"
  },
  {
    label: "Finance",
    value: "Finance",
    description: "Money moves that empower your future self.",
    icon: Timer,
    accent: "bg-fuchsia-100 text-fuchsia-600"
  },
  {
    label: "Confidence",
    value: "Confidence",
    description: "Celebrations of your wins and inner voice.",
    icon: Sparkles,
    accent: "bg-purple-100 text-purple-600"
  }
] as const;

type CategoryValue = (typeof CATEGORIES)[number]["value"];

type Priority = "Glow" | "Bold" | "Gentle";

type EnergyLevel = "Low" | "Medium" | "High";

type Task = {
  id: string;
  title: string;
  category: CategoryValue;
  dueDate?: string | null;
  notes?: string;
  priority: Priority;
  energy: EnergyLevel;
  completed: boolean;
};

type MentorSuggestion = {
  title: string;
  category: string;
  reason: string;
};

type TaskAction =
  | { type: "hydrate"; payload: Task[] }
  | { type: "add"; payload: Task }
  | { type: "toggle"; payload: string }
  | { type: "remove"; payload: string };

function tasksReducer(state: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case "hydrate":
      return action.payload;
    case "add":
      return [action.payload, ...state];
    case "toggle":
      return state.map((task) =>
        task.id === action.payload ? { ...task, completed: !task.completed } : task
      );
    case "remove":
      return state.filter((task) => task.id !== action.payload);
    default:
      return state;
  }
}

const INITIAL_TASKS: Task[] = [
  {
    id: "starter-1",
    title: "Glow-up morning stretch & affirmations",
    category: "Self-Care",
    notes: "Play your favorite hype song and celebrate one thing you love about yourself.",
    priority: "Glow",
    energy: "Low",
    completed: false
  },
  {
    id: "starter-2",
    title: "Reach out to a mentor or role model",
    category: "Career Growth",
    notes: "Send a 3-sentence update celebrating a win and asking for insight on your next move.",
    priority: "Bold",
    energy: "Medium",
    completed: false
  },
  {
    id: "starter-3",
    title: "Hydration break + beauty reset",
    category: "Wellness",
    notes: "Refill your water bottle, add a slice of citrus, and touch up your lip balm.",
    priority: "Gentle",
    energy: "Low",
    completed: false
  }
];

const PRIORITY_THEME: Record<Priority, string> = {
  Glow: "bg-white text-blossom-500 border border-blossom-300",
  Bold: "bg-blossom-500 text-white",
  Gentle: "bg-slate-100 text-slate-700"
};

const ENERGY_THEME: Record<EnergyLevel, string> = {
  High: "text-emerald-600",
  Medium: "text-amber-500",
  Low: "text-slate-400"
};

const QUICK_ADD_TEMPLATES: Array<{ title: string; category: CategoryValue }> = [
  { title: "Five-minute gratitude voice memo", category: "Confidence" },
  { title: "Inbox zero power sweep", category: "Career Growth" },
  { title: "Lunar breathing break", category: "Wellness" },
  { title: "Compliment a friend challenge", category: "Relationships" }
];

export default function AuroraPlannerPage() {
  const [tasks, dispatch] = useReducer(tasksReducer, INITIAL_TASKS);
  const [categoryFilter, setCategoryFilter] = useState<CategoryValue | "All">("All");
  const [energyFilter, setEnergyFilter] = useState<EnergyLevel | "All">("All");
  const [focus, setFocus] = useState("Design a day that feels like a hug and fuels my dreams");
  const [mentorSuggestions, setMentorSuggestions] = useState<MentorSuggestion[]>([]);
  const [isPending, startTransition] = useTransition();
  const [aiMode, setAiMode] = useState<"idle" | "loading" | "error" | "ready">("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Task[];
        dispatch({ type: "hydrate", payload: parsed });
      } catch (error) {
        console.warn("Unable to parse stored tasks", error);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const categoryMatch = categoryFilter === "All" || task.category === categoryFilter;
      const energyMatch = energyFilter === "All" || task.energy === energyFilter;
      return categoryMatch && energyMatch;
    });
  }, [tasks, categoryFilter, energyFilter]);

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks]
  );

  const completionRate = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const categoryHighlights = useMemo(() => {
    return CATEGORIES.map((category) => {
      const total = tasks.filter((task) => task.category === category.value).length;
      const completed = tasks.filter(
        (task) => task.category === category.value && task.completed
      ).length;
      return {
        ...category,
        total,
        completed,
        focusScore: total ? Math.round((completed / total) * 100) : 0
      };
    }).sort((a, b) => b.focusScore - a.focusScore);
  }, [tasks]);

  const radiantCategory = categoryHighlights[0];

  useEffect(() => {
    if (aiMode === "idle" && mentorSuggestions.length === 0) {
      handleMentorRefresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiMode, mentorSuggestions.length]);

  function handleAddTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = (formData.get("title") as string)?.trim();
    const category = formData.get("category") as CategoryValue;
    const priority = formData.get("priority") as Priority;
    const energy = formData.get("energy") as EnergyLevel;
    const notes = (formData.get("notes") as string)?.trim();
    const dueDate = (formData.get("dueDate") as string) || undefined;

    if (!title) return;

    dispatch({
      type: "add",
      payload: {
        id: crypto.randomUUID(),
        title,
        category,
        priority,
        energy,
        notes,
        dueDate,
        completed: false
      }
    });

    event.currentTarget.reset();
  }

  function handleQuickAdd(template: { title: string; category: CategoryValue }) {
    dispatch({
      type: "add",
      payload: {
        id: crypto.randomUUID(),
        title: template.title,
        category: template.category,
        priority: "Glow",
        energy: "Low",
        completed: false
      }
    });
  }

  function handleToggleTask(taskId: string) {
    dispatch({ type: "toggle", payload: taskId });
  }

  function handleRemoveTask(taskId: string) {
    dispatch({ type: "remove", payload: taskId });
  }

  function handleMentorRefresh() {
    startTransition(async () => {
      setAiMode("loading");
      try {
        const response = await fetch("/api/mentor", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            focus,
            currentTasks: tasks.map((task) => task.title)
          })
        });

        if (!response.ok) {
          throw new Error("Unable to reach mentor right now");
        }

        const data = (await response.json()) as {
          suggestions: MentorSuggestion[];
          mode?: string;
        };

        setMentorSuggestions(data.suggestions);
        setAiMode("ready");
      } catch (error) {
        console.error(error);
        setAiMode("error");
      }
    });
  }

  return (
    <main className="min-h-screen pb-24">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-blossom-200/50 via-white/30 to-transparent" />
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 pt-12 md:px-12">
        <section className="glass-panel rounded-3xl p-8 md:p-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-blossom-100 px-3 py-1 text-sm font-medium text-blossom-600">
                <Sparkles className="h-4 w-4" />
                Crafted for women & girls reclaiming their glow
              </span>
              <h1 className="text-4xl font-semibold tracking-tight text-midnight-950 md:text-5xl">
                Aurora Tasks keeps your ambition, wellness, and joy in radiant harmony.
              </h1>
              <p className="text-lg text-midnight-950/70">
                Design days that celebrate every version of you. Capture bold goals, love on your mind & body, and let the AI mentor offer gentle nudges tailored for your season.
              </p>
            </div>
            <div className="rounded-3xl bg-gradient-to-br from-blossom-400 via-blossom-500 to-blossom-600 p-[1px] shadow-xl">
              <div className="flex h-full w-[250px] flex-col gap-4 rounded-[28px] bg-white/95 p-6 text-midnight-950">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-blossom-100 p-3 text-blossom-600">
                    <Sunrise className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-midnight-950/50">Current vibe</p>
                    <p className="font-semibold">Radiant momentum</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-midnight-950/40">
                    COMPLETION
                  </p>
                  <p className="mt-1 text-4xl font-semibold text-blossom-500">{completionRate}%</p>
                  <p className="text-sm text-midnight-950/50">
                    {completedCount} task{completedCount === 1 ? "" : "s"} celebrated out of {tasks.length}
                  </p>
                </div>
                {radiantCategory ? (
                  <div className="rounded-2xl bg-blossom-50 p-3 text-sm">
                    <p className="text-xs uppercase tracking-wide text-blossom-400">
                      Spotlight focus
                    </p>
                    <p className="font-semibold text-blossom-600">{radiantCategory.label}</p>
                    <p className="text-xs text-blossom-400">
                      {radiantCategory.focusScore}% of your intentions here are blossoming.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="space-y-6">
            <div className="glass-panel rounded-3xl p-6 md:p-8">
              <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-midnight-950">Create a sparkling intention</h2>
                  <p className="text-sm text-midnight-950/60">
                    Add what matters most—your plan, your energy, your pace.
                  </p>
                </div>
              </header>
              <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleAddTask}>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-midnight-950" htmlFor="title">
                    Intention title
                  </label>
                  <input
                    id="title"
                    name="title"
                    placeholder="e.g. Craft a morning routine that feels luxurious"
                    className="mt-2 w-full rounded-2xl border border-midnight-950/10 bg-white/80 px-4 py-3 text-base shadow-sm focus:border-blossom-400 focus:outline-none focus:ring-2 focus:ring-blossom-100"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-midnight-950" htmlFor="category">
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    className="mt-2 w-full rounded-2xl border border-midnight-950/10 bg-white/80 px-3 py-3 text-sm focus:border-blossom-400 focus:outline-none focus:ring-2 focus:ring-blossom-100"
                    defaultValue="Self-Care"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-midnight-950" htmlFor="priority">
                    Energy intention
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    className="mt-2 w-full rounded-2xl border border-midnight-950/10 bg-white/80 px-3 py-3 text-sm focus:border-blossom-400 focus:outline-none focus:ring-2 focus:ring-blossom-100"
                    defaultValue="Glow"
                  >
                    <option value="Glow">Glow (celebrated)</option>
                    <option value="Bold">Bold (stretch)</option>
                    <option value="Gentle">Gentle (restful)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-midnight-950" htmlFor="energy">
                    Energy level
                  </label>
                  <select
                    id="energy"
                    name="energy"
                    className="mt-2 w-full rounded-2xl border border-midnight-950/10 bg-white/80 px-3 py-3 text-sm focus:border-blossom-400 focus:outline-none focus:ring-2 focus:ring-blossom-100"
                    defaultValue="Medium"
                  >
                    <option value="High">High sparkle</option>
                    <option value="Medium">Balanced</option>
                    <option value="Low">Cozy</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-midnight-950" htmlFor="dueDate">
                    Gentle deadline (optional)
                  </label>
                  <input
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    className="mt-2 w-full rounded-2xl border border-midnight-950/10 bg-white/80 px-3 py-3 text-sm focus:border-blossom-400 focus:outline-none focus:ring-2 focus:ring-blossom-100"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-midnight-950" htmlFor="notes">
                    Notes or mantra
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    placeholder="Affirmations, steps, or love notes for future you"
                    className="mt-2 w-full rounded-2xl border border-midnight-950/10 bg-white/80 px-4 py-3 text-sm shadow-sm focus:border-blossom-400 focus:outline-none focus:ring-2 focus:ring-blossom-100"
                  />
                </div>
                <div className="md:col-span-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blossom-400 via-blossom-500 to-blossom-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blossom-400/30 transition hover:from-blossom-500 hover:via-blossom-600 hover:to-blossom-700"
                  >
                    <Wand2 className="h-4 w-4" />
                    Add intention
                  </button>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-midnight-950/50">
                    Quick add:
                    {QUICK_ADD_TEMPLATES.map((template) => (
                      <button
                        key={template.title}
                        type="button"
                        onClick={() => handleQuickAdd(template)}
                        className="rounded-full bg-white/70 px-3 py-1 font-medium text-midnight-950 transition hover:bg-blossom-100"
                      >
                        {template.title}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            <div className="glass-panel rounded-3xl p-6 md:p-8">
              <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-midnight-950">Today&apos;s Radiance Map</h2>
                  <p className="text-sm text-midnight-950/60">
                    Filter by focus and energy to match your mood.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    className="rounded-full border border-midnight-950/10 bg-white/70 px-4 py-2 text-sm"
                    value={categoryFilter}
                    onChange={(event) =>
                      setCategoryFilter(event.target.value as CategoryValue | "All")
                    }
                  >
                    <option value="All">All categories</option>
                    {CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                  <select
                    className="rounded-full border border-midnight-950/10 bg-white/70 px-4 py-2 text-sm"
                    value={energyFilter}
                    onChange={(event) => setEnergyFilter(event.target.value as EnergyLevel | "All")}
                  >
                    <option value="All">All energy levels</option>
                    <option value="High">High sparkle</option>
                    <option value="Medium">Balanced</option>
                    <option value="Low">Cozy</option>
                  </select>
                </div>
              </header>

              <div className="mt-6 grid gap-4">
                {filteredTasks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-blossom-200 bg-white/70 p-8 text-center text-sm text-midnight-950/60">
                    Nothing here yet—time to add a new intention or let Aurora suggest one for you.
                  </div>
                ) : (
                  filteredTasks.map((task) => (
                    <article
                      key={task.id}
                      className={clsx(
                        "fade-in group flex flex-col gap-3 rounded-2xl bg-white/80 p-5 shadow-sm transition hover:-translate-y-[2px] hover:shadow-lg",
                        task.completed ? "opacity-60" : ""
                      )}
                      style={{ animationDelay: "60ms" }}
                    >
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => handleToggleTask(task.id)}
                          className={clsx(
                            "flex items-center gap-3 text-left",
                            task.completed ? "text-midnight-950/40" : ""
                          )}
                        >
                          <span
                            className={clsx(
                              "flex h-10 w-10 items-center justify-center rounded-full border-2",
                              task.completed
                                ? "border-blossom-400 bg-blossom-100 text-blossom-500"
                                : "border-blossom-200 text-blossom-300"
                            )}
                          >
                            <CheckCircle2 className="h-5 w-5" />
                          </span>
                          <div>
                            <h3 className="font-semibold text-lg text-midnight-950">{task.title}</h3>
                            {task.notes ? (
                              <p className="text-sm text-midnight-950/60">{task.notes}</p>
                            ) : null}
                          </div>
                        </button>
                        <div className="flex items-center gap-2">
                          <span
                            className={clsx(
                              "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
                              PRIORITY_THEME[task.priority]
                            )}
                          >
                            <Sparkles className="h-3 w-3" />
                            {task.priority}
                          </span>
                          <span className={clsx("text-xs font-medium", ENERGY_THEME[task.energy])}>
                            {task.energy} energy
                          </span>
                        </div>
                      </div>
                      <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-midnight-950/60">
                        <div className="inline-flex items-center gap-2">
                          <CategoryPill value={task.category} />
                          {task.dueDate ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-3 py-1">
                              <CalendarHeart className="h-3 w-3" /> Due {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveTask(task.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-transparent px-3 py-1 text-sm font-medium text-midnight-950/50 transition hover:bg-blossom-100 hover:text-blossom-600"
                        >
                          <ListChecks className="h-3.5 w-3.5" /> Remove
                        </button>
                      </footer>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="glass-panel rounded-3xl p-6 md:p-8">
              <h2 className="text-xl font-semibold text-midnight-950">Aurora AI Mentor</h2>
              <p className="mt-1 text-sm text-midnight-950/60">
                Invite compassionate guidance. Describe what you&apos;re craving and Aurora will offer playful, achievable nudges.
              </p>
              <form
                className="mt-4 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleMentorRefresh();
                }}
              >
                <label className="text-xs uppercase tracking-[0.2em] text-midnight-950/40" htmlFor="focus">
                  focus message
                </label>
                <textarea
                  id="focus"
                  value={focus}
                  onChange={(event) => setFocus(event.target.value)}
                  rows={4}
                  className="w-full rounded-2xl border border-midnight-950/10 bg-white/70 px-4 py-3 text-sm shadow-inner focus:border-blossom-400 focus:outline-none focus:ring-2 focus:ring-blossom-100"
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-midnight-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-midnight-950/90 disabled:cursor-not-allowed disabled:bg-midnight-950/60"
                >
                  <Sparkles className={clsx("h-4 w-4", isPending ? "animate-spin" : "")} />
                  {isPending ? "Crafting suggestions..." : "Refresh guidance"}
                </button>
              </form>
              <div className="mt-6 space-y-4">
                {mentorSuggestions.map((suggestion) => (
                  <div key={suggestion.title} className="rounded-2xl bg-white/80 p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-midnight-950">
                        {suggestion.title}
                      </h3>
                      <span className="text-xs font-medium text-blossom-500">
                        {suggestion.category}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-midnight-950/60">{suggestion.reason}</p>
                  </div>
                ))}
                {mentorSuggestions.length === 0 && aiMode === "loading" ? (
                  <div className="rounded-2xl border border-dashed border-blossom-200 bg-white/60 p-6 text-center text-sm text-midnight-950/60">
                    Gathering sparkling ideas for you...
                  </div>
                ) : null}
                {aiMode === "error" ? (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-600">
                    Aurora is taking a breather. Try again in a moment or keep celebrating what you can control.
                  </div>
                ) : null}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-6 md:p-8">
              <h2 className="text-xl font-semibold text-midnight-950">Glow tracker</h2>
              <p className="mt-1 text-sm text-midnight-950/60">
                Celebrate how you&apos;re tending to each part of your life this week.
              </p>
              <div className="mt-6 space-y-4">
                {categoryHighlights.map((category) => (
                  <div key={category.value} className="rounded-2xl bg-white/70 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={clsx(
                            "flex h-10 w-10 items-center justify-center rounded-full",
                            category.accent
                          )}
                        >
                          <category.icon className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-midnight-950">{category.label}</p>
                          <p className="text-xs text-midnight-950/50">
                            {category.completed} of {category.total} celebrated
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-blossom-500">
                        {category.focusScore}%
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/60">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blossom-300 via-blossom-400 to-blossom-500"
                        style={{ width: `${category.focusScore}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-6 md:p-8">
              <h2 className="text-xl font-semibold text-midnight-950">Evening wind-down</h2>
              <ul className="mt-4 space-y-3 text-sm text-midnight-950/70">
                <li className="flex items-start gap-3">
                  <Moon className="mt-1 h-4 w-4 text-blossom-400" />
                  Whisper three things you adored about yourself today.
                </li>
                <li className="flex items-start gap-3">
                  <Heart className="mt-1 h-4 w-4 text-blossom-400" />
                  Text a friend or sister with a proud update—even the tiny wins count.
                </li>
                <li className="flex items-start gap-3">
                  <Timer className="mt-1 h-4 w-4 text-blossom-400" />
                  Prep one gift for tomorrow&apos;s self: lay out an outfit, queue a playlist, or set a nourishing breakfast.
                </li>
              </ul>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function CategoryPill({ value }: { value: CategoryValue }) {
  const category = CATEGORIES.find((item) => item.value === value);
  if (!category) return null;

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
        category.accent
      )}
    >
      <category.icon className="h-3.5 w-3.5" />
      {category.label}
    </span>
  );
}
