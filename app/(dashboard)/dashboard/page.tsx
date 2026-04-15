import { createClient } from "../../utils/supabase/server";
import {
  Bell,
  CalendarDays,
  Clock3,
  Layers3,
  Menu,
  Plus,
  Search,
  Sparkles,
  Users,
  Zap,
  CircleAlert,
  Activity,
  MoreHorizontal,
  Target,
  TrendingUp,
  Brain,
  TimerReset,
  MessageSquare,
  GripVertical,
  Clock4,
  ArrowUpRight,
  Flame,
} from "lucide-react";

const stats = [
  { label: "Focus time", value: "17h 30m", sub: "58% of 30h goals", icon: Clock3, tone: "emerald" },
  { label: "Meetings", value: "5h 15m", sub: "8 total meetings this week", icon: Users, tone: "amber" },
  { label: "Break time", value: "3h 40m", sub: "Breaks make up 18% of total time", icon: TimerReset, tone: "violet" },
  { label: "Distractions", value: "628", sub: "Most common: phone notification", icon: CircleAlert, tone: "rose" },
];

const insights = [
  { title: "Best focus window", text: "You're most productive before noon. Prioritize deep work.", icon: Target },
  { title: "Use 2x Pomodoro before meetings", text: "Break into 25-min sprints with 5-min breaks to stay fresh.", icon: Zap },
  { title: "Batch similar tasks", text: "Group related work in the morning to reduce context switching fatigue.", icon: Layers3 },
];

const timeline = [
  { time: "09:00 AM", title: "Focus Work", desc: "UI polishing & bug fixes", active: false },
  { time: "10:30 AM", title: "Team Sync", desc: "Weekly goals alignment", active: false },
  { time: "12:00 PM", title: "Lunch Break", desc: "Take a walk & eat healthy", active: true },
  { time: "1:30 PM", title: "1:1 Check-in", desc: "Catch up with manager", active: false },
];

const activity = [
  { title: "PR Merged", text: "Auth module refactoring completed.", tag: "2m ago", color: "sky" },
  { title: "New Issue Created", text: "Dashboard chart rendering bug on mobile viewports.", tag: "15m ago", color: "amber" },
  { title: "Design System Updated", text: "New button variants added to Figma.", tag: "1h ago", color: "violet" },
];

const week = [
  { day: "Mon", value: 42 },
  { day: "Tue", value: 78 },
  { day: "Wed", value: 60 },
  { day: "Thu", value: 92 },
  { day: "Fri", value: 68 },
  { day: "Sat", value: 48 },
];

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}
    >
      {children}
    </div>
  );
}

function ToneDot({ tone }: { tone: string }) {
  const tones: Record<string, string> = {
    sky: "bg-sky-500",
    amber: "bg-amber-500",
    violet: "bg-violet-500",
  };
  return <span className={`inline-flex h-2.5 w-2.5 rounded-full ${tones[tone] ?? "bg-slate-400"}`} />;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const name = user?.user_metadata.full_name ?? "Developer";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-[1440px] px-4 py-4 lg:px-6 lg:py-6">
        <header className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-1 items-center gap-3">
            <button className="rounded-xl p-2 hover:bg-slate-100 lg:hidden">
              <Menu size={18} />
            </button>

            <div className="hidden flex-1 max-w-[560px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500 sm:flex">
              <Search size={16} />
              <span className="text-sm">Search tasks, docs, or jump to...</span>
              <kbd className="ml-auto rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-500">
                ⌘ K
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="rounded-xl p-2 hover:bg-slate-100">
              <Bell size={18} />
            </button>
            <button className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sky-600">
              <Plus size={16} />
              New Task
            </button>
          </div>
        </header>

        <main className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section className="space-y-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
              <Card className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Overview</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight">Good morning, {name}.</h1>
                    <p className="mt-2 text-sm text-slate-500">
                      Here&apos;s your productivity breakdown.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-sm">
                    <div className="flex items-center gap-2 text-sm">
                      <Sparkles size={14} className="text-violet-300" />
                      Level 12
                    </div>
                    <div className="mt-2 text-right text-sm font-semibold">2,458 / 3,000 xp</div>
                    <div className="mt-2 h-2 w-40 rounded-full bg-white/10">
                      <div className="h-2 w-[82%] rounded-full bg-violet-400" />
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain size={16} className="text-violet-600" />
                    <h2 className="font-semibold">AI Insights</h2>
                  </div>
                  <MoreHorizontal size={16} className="text-slate-400" />
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Based on last week, here&apos;s what we suggest:
                </p>

                <div className="mt-4 space-y-3">
                  {insights.map((item) => (
                    <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <item.icon size={14} className="text-slate-700" />
                        {item.title}
                      </div>
                      <p className="mt-2 text-sm text-slate-500">{item.text}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {stats.map((s) => (
                <Card key={s.label} className="p-5">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-sm font-medium">{s.label}</span>
                    <s.icon size={16} className="text-slate-400" />
                  </div>

                  <div className="mt-3 text-3xl font-semibold tracking-tight">{s.value}</div>

                  <div className="mt-4 h-10 rounded-xl bg-slate-50 p-2">
                    <div className="flex h-full items-end gap-1">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <span
                          key={i}
                          className={`w-full rounded-sm ${i < 7 ? "bg-emerald-400" : "bg-slate-200"}`}
                          style={{ height: `${25 + (i % 4) * 12}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-500">{s.sub}</p>
                </Card>
              ))}
            </div>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-slate-500" />
                  <h2 className="font-semibold">Today&apos;s Timeline</h2>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  Live
                </span>
              </div>

              <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-4 flex min-w-[760px] gap-3 text-[11px] text-slate-400">
                  {[
                    "08:00",
                    "08:30",
                    "09:00",
                    "09:30",
                    "10:00",
                    "10:30",
                    "11:00",
                    "11:30",
                    "12:00",
                    "12:30",
                    "01:00",
                    "01:30",
                    "02:00",
                    "02:30",
                  ].map((t) => (
                    <span key={t} className="w-14">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="relative min-w-[760px] grid grid-cols-4 gap-3">
                  {timeline.map((item) => (
                    <div
                      key={item.title}
                      className={`rounded-2xl border p-4 ${
                        item.active ? "border-emerald-300 bg-white shadow-sm" : "border-transparent bg-white/70"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{item.time}</span>
                        <GripVertical size={14} />
                      </div>
                      <h3 className="mt-4 font-semibold">{item.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{item.desc}</p>

                      {item.active && (
                        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                          <div className="h-2 w-2 rounded-full bg-emerald-500" />
                          In progress
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-slate-500" />
                    <h2 className="font-semibold">Weekly Activity Overview</h2>
                  </div>
                  <div className="mt-2 flex items-end gap-2">
                    <span className="text-3xl font-semibold">24.9h</span>
                    <span className="pb-1 text-sm text-slate-500">Total focus time this week</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-6 items-end gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                {week.map((d) => (
                  <div key={d.day} className="flex flex-col items-center gap-3">
                    <div className="flex h-64 w-full items-end justify-center rounded-xl border border-slate-200 bg-white p-2">
                      <div
                        className={`w-10 rounded-lg ${d.day === "Tue" || d.day === "Wed" || d.day === "Fri" ? "bg-amber-400" : "bg-emerald-400"}`}
                        style={{ height: `${d.value}%` }}
                      />
                    </div>
                    <span className="text-sm text-slate-500">{d.day}</span>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <aside className="space-y-6">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity size={16} className="text-slate-500" />
                  <h2 className="font-semibold">Live Activity</h2>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  ● Live
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {activity.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 font-medium">
                        <ToneDot tone={item.color} />
                        {item.title}
                      </div>
                      <span className="text-xs text-slate-400">{item.tag}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">{item.text}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2">
                <MessageSquare size={16} className="text-slate-500" />
                <h2 className="font-semibold">Workspace Snapshot</h2>
              </div>

              <div className="mt-4 space-y-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Tasks completed</span>
                    <span className="text-emerald-600">+18%</span>
                  </div>
                  <div className="mt-2 text-2xl font-semibold">42</div>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Meetings today</span>
                    <span className="text-sky-600">3</span>
                  </div>
                  <div className="mt-2 text-2xl font-semibold">5h 15m</div>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Focus score</span>
                    <span className="text-violet-600">A-</span>
                  </div>
                  <div className="mt-2 text-2xl font-semibold">87/100</div>
                </div>
              </div>
            </Card>
          </aside>
        </main>
      </div>
    </div>
  );
}