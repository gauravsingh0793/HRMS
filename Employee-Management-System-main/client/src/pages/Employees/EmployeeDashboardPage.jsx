import { useEffect, useMemo, useState } from "react";
// SidebarInset removed to avoid provider dependency for this standalone layout
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { apiService } from "@/redux/apis/APIService";
import { EmployeeProfileEndPoints } from "@/redux/apis/APIsEndpoints";
import { CalendarDays, Clock3, Filter, PieChart, UserX, Cake, CheckCircle2, ListTodo } from "lucide-react";

export const EmployeeDashboardPage = () => {
  const [me, setMe] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const profileRes = await apiService.get(EmployeeProfileEndPoints.GET, { withCredentials: true });
        setMe(profileRes.data?.data || null);
      } catch (err) {
        setMe(null);
      }
    };
    load();
  }, []);

  const displayName = useMemo(() => {
    const full = [me?.firstname, me?.lastname].filter(Boolean).join(" ").trim();
    return full || "Gaurav Singh";
  }, [me]);

  const greeting = "Good Morning";
  const thought = "Progress is built one focused day at a time.";

  const performanceValue = 90;
  const performanceRing = useMemo(() => {
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const progress = (performanceValue / 100) * circumference;
    return { radius, circumference, progress };
  }, [performanceValue]);

  const timeLogRing = useMemo(() => {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    return { radius, circumference, progress: 0 };
  }, []);

  const announcements = useMemo(() => ([
    { date: "Dec 20", title: "Quarterly town hall" },
    { date: "Dec 22", title: "Security training deadline" },
    { date: "Dec 24", title: "Holiday schedule notice" },
  ]), []);

  const leaveNotices = useMemo(() => ([
    { name: "Ananya Rao", dates: "Dec 21 - Dec 24", type: "Annual Leave" },
    { name: "David Kim", dates: "Dec 23", type: "Half-day" },
  ]), []);

  // Mock data for absent/half-day employees
  const absentEmployees = useMemo(() => ([
    { 
      name: "Sarah Johnson", 
      status: "Absent", 
      department: "Engineering",
      avatar: "SJ",
      color: "bg-rose-100 text-rose-700"
    },
    { 
      name: "Michael Chen", 
      status: "Half Day", 
      department: "Marketing",
      avatar: "MC",
      color: "bg-blue-100 text-blue-700"
    },
    { 
      name: "Emily Davis", 
      status: "Absent", 
      department: "Sales",
      avatar: "ED",
      color: "bg-purple-100 text-purple-700"
    },
    { 
      name: "James Wilson", 
      status: "Half Day", 
      department: "HR",
      avatar: "JW",
      color: "bg-amber-100 text-amber-700"
    },
  ]), []);

  // Mock data for employee birthdays
  const upcomingBirthdays = useMemo(() => ([
    { 
      name: "Alex Martinez", 
      date: "Today",
      department: "Design",
      avatar: "AM",
      color: "bg-pink-100 text-pink-700"
    },
    { 
      name: "Lisa Anderson", 
      date: "Tomorrow",
      department: "Finance",
      avatar: "LA",
      color: "bg-indigo-100 text-indigo-700"
    },
    { 
      name: "Robert Lee", 
      date: "Dec 22",
      department: "Operations",
      avatar: "RL",
      color: "bg-teal-100 text-teal-700"
    },
    { 
      name: "Nina Patel", 
      date: "Dec 24",
      department: "IT",
      avatar: "NP",
      color: "bg-emerald-100 text-emerald-700"
    },
  ]), []);

  // Mock data for tasks
  const tasks = useMemo(() => ({
    total: 12,
    completed: 8,
    pending: 4,
    items: [
      { id: 1, title: "Complete quarterly report", priority: "High", dueDate: "Today" },
      { id: 2, title: "Review team feedback", priority: "Medium", dueDate: "Tomorrow" },
      { id: 3, title: "Update project documentation", priority: "Low", dueDate: "Dec 22" },
      { id: 4, title: "Prepare presentation slides", priority: "High", dueDate: "Dec 23" },
    ]
  }), []);

  const calendarMeta = useMemo(() => {
    const year = 2025;
    const month = 11; // December is 11 in zero-based index
    const start = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    return { year, month, start, days };
  }, []);

  const calendarDays = useMemo(() => {
    const blanks = Array.from({ length: calendarMeta.start }, () => null);
    const nums = Array.from({ length: calendarMeta.days }, (_, i) => i + 1);
    return [...blanks, ...nums];
  }, [calendarMeta]);

  const todayInfo = useMemo(() => {
    const d = new Date();
    const day = d.getDate();
    const formatted = `${String(day).padStart(2, "0")} ${d.toLocaleString("en-US", { month: "short" })}, ${d.getFullYear()}`;
    return { day, month: d.getMonth(), year: d.getFullYear(), formatted };
  }, []);

  return (
    <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr] items-start">
          <div className="space-y-4">
            <Card className="shadow-sm">
              <CardContent className="p-5 space-y-2">
                <div className="text-2xl font-normal text-slate-900">
                  {greeting} <span className="font-semibold">{displayName}</span> 👋
                </div>
                <div className="text-sm text-indigo-700">{thought}</div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <CardTitle className="text-base font-semibold text-slate-900">Employee Performance</CardTitle>
                  {/* Subtitle removed per request */}
                </div>
                <div className="text-xs text-slate-500">Dec 01 - Dec 19, 2025</div>
              </CardHeader>
              <div className="h-px bg-slate-200 mx-4 mb-3" />
              <CardContent className="pt-1 flex flex-col sm:flex-row items-center gap-5">
                <div className="relative w-36 h-36 shrink-0">
                  <svg className="absolute inset-0" viewBox="0 0 144 144">
                    <circle
                      cx="72"
                      cy="72"
                      r={performanceRing.radius}
                      strokeWidth="10"
                      className="text-slate-200"
                      stroke="currentColor"
                      fill="none"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r={performanceRing.radius}
                      strokeWidth="10"
                      className="text-emerald-500"
                      stroke="currentColor"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${performanceRing.progress} ${performanceRing.circumference}`}
                      transform="rotate(-90 72 72)"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <div className="text-3xl font-semibold text-slate-900">{performanceValue}%</div>
                  </div>
                </div>
                <div className="text-sm text-slate-700 leading-relaxed text-center sm:text-left">
                  Overall performance looks strong. Continue maintaining punctuality and consistent attendance to keep metrics in the green.
                </div>
              </CardContent>
            </Card>

            {/* Absent/Half-day Employees Card */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-red-50">
                    <UserX className="w-4 h-4 text-red-600" />
                  </div>
                  <CardTitle className="text-base font-semibold text-slate-900">Today's Absences</CardTitle>
                </div>
              </CardHeader>
              <div className="h-px bg-slate-200 mx-4 mb-3" />
              <CardContent className="pt-0 space-y-3">
                {absentEmployees.map((employee, idx) => (
                  <div
                    key={idx}
                    className="group flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-slate-50 to-slate-50/50 hover:from-white hover:to-slate-50 border border-slate-100 hover:border-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className={`w-10 h-10 rounded-full ${employee.color} flex items-center justify-center text-sm font-semibold shrink-0 shadow-sm`}>
                      {employee.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900 text-sm truncate">{employee.name}</div>
                      <div className="text-xs text-slate-500 truncate">{employee.department}</div>
                    </div>
                    <div className="shrink-0">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        employee.status === "Absent" 
                          ? "bg-red-100 text-red-700 border border-red-200" 
                          : "bg-amber-100 text-amber-700 border border-amber-200"
                      }`}>
                        {employee.status}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Employee Birthdays Card */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-pink-50">
                    <Cake className="w-4 h-4 text-pink-600" />
                  </div>
                  <CardTitle className="text-base font-semibold text-slate-900">Upcoming Birthdays</CardTitle>
                </div>
              </CardHeader>
              <div className="h-px bg-slate-200 mx-4 mb-3" />
              <CardContent className="pt-0 space-y-3">
                {upcomingBirthdays.map((employee, idx) => (
                  <div
                    key={idx}
                    className="group flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-pink-50/50 to-purple-50/30 hover:from-pink-50 hover:to-purple-50 border border-pink-100 hover:border-pink-200 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className={`w-10 h-10 rounded-full ${employee.color} flex items-center justify-center text-sm font-semibold shrink-0 shadow-sm`}>
                      {employee.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900 text-sm truncate">{employee.name}</div>
                      <div className="text-xs text-slate-500 truncate">{employee.department}</div>
                    </div>
                    <div className="shrink-0">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        employee.date === "Today" 
                          ? "bg-gradient-to-r from-pink-100 to-rose-100 text-pink-700 border border-pink-200" 
                          : "bg-purple-50 text-purple-700 border border-purple-200"
                      }`}>
                        🎂 {employee.date}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="shadow-sm self-start">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock3 className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                    <CardTitle className="text-base font-semibold text-slate-900">Time Log</CardTitle>
                  </div>
                  <div className="text-xs text-slate-600 text-right">{todayInfo.formatted}</div>
                </div>
              </CardHeader>
              <div className="h-px bg-slate-200 mx-4 mb-3" />
              <CardContent className="pt-2 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="relative w-32 h-32">
                    <svg className="absolute inset-0" viewBox="0 0 140 140">
                      <circle
                        cx="70"
                        cy="70"
                        r={timeLogRing.radius}
                        strokeWidth="10"
                        className="text-slate-200"
                        stroke="currentColor"
                        fill="none"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r={timeLogRing.radius}
                        strokeWidth="10"
                        className="text-emerald-500"
                        stroke="currentColor"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${timeLogRing.progress} ${timeLogRing.circumference}`}
                        transform="rotate(-90 70 70)"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <div className="text-2xl font-semibold text-slate-900">0h</div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <table className="w-full text-xs text-left border border-slate-100 rounded-lg overflow-hidden">
                      <thead className="bg-indigo-50 text-slate-700">
                        <tr>
                          <th className="px-3 py-2 font-semibold text-slate-900">Location</th>
                          <th className="px-3 py-2 font-semibold text-slate-900">In Time</th>
                          <th className="px-3 py-2 font-semibold text-slate-900">Out Time</th>
                          <th className="px-3 py-2 font-semibold text-slate-900">Presence</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white text-slate-800">
                        <tr className="border-t border-slate-100">
                          <td className="px-3 py-2 font-medium text-slate-900">Head Office</td>
                          <td className="px-3 py-2">09:30 AM</td>
                          <td className="px-3 py-2">06:15 PM</td>
                          <td className="px-3 py-2 text-emerald-600 font-semibold">Present</td>
                        </tr>
                        <tr className="border-t border-slate-100">
                          <td className="px-3 py-2 font-medium text-slate-900">Remote</td>
                          <td className="px-3 py-2">10:00 AM</td>
                          <td className="px-3 py-2">05:45 PM</td>
                          <td className="px-3 py-2 text-amber-600 font-semibold">Half Day</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    <CardTitle className="text-base font-semibold text-slate-900">Calendar</CardTitle>
                  </div>
                  <div className="text-xs text-slate-600 text-right">December 2025</div>
                </div>
              </CardHeader>
              <div className="h-px bg-slate-200 mx-4 mb-3" />
              <CardContent className="pt-2">
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-indigo-700 bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 rounded-lg p-1 mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d} className="py-1 rounded-md">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-sm">
                  {calendarDays.map((d, i) => {
                    const isToday = Boolean(d) && todayInfo.year === calendarMeta.year && todayInfo.month === calendarMeta.month && todayInfo.day === d;
                    const isWeekend = Boolean(d) && (i % 7 === 0 || i % 7 === 6);
                    let style = "";
                    if (!d) {
                      style = "text-slate-300";
                    } else if (isToday) {
                      style = "bg-indigo-100 border border-indigo-300 text-indigo-800 font-semibold shadow-sm";
                    } else if (isWeekend) {
                      style = "bg-orange-50 border border-orange-200 text-orange-700";
                    } else {
                      style = "bg-white border border-slate-200 text-slate-900";
                    }
                    return (
                      <div
                        key={i}
                        className={`h-9 flex items-center justify-center rounded-md ${style}`}
                      >
                        {d || ""}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Task Management Card */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-blue-50">
                    <ListTodo className="w-4 h-4 text-blue-600" />
                  </div>
                  <CardTitle className="text-base font-semibold text-slate-900">My Tasks</CardTitle>
                </div>
              </CardHeader>
              <div className="h-px bg-slate-200 mx-4 mb-3" />
              <CardContent className="pt-0 space-y-4">
                {/* Task Summary Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100">
                    <div className="text-2xl font-bold text-blue-700">{tasks.total}</div>
                    <div className="text-xs text-slate-600 mt-1">Total Tasks</div>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-3 border border-emerald-100">
                    <div className="text-2xl font-bold text-emerald-700">{tasks.completed}</div>
                    <div className="text-xs text-slate-600 mt-1">Completed</div>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 border border-amber-100">
                    <div className="text-2xl font-bold text-amber-700">{tasks.pending}</div>
                    <div className="text-xs text-slate-600 mt-1">Pending</div>
                  </div>
                </div>

                {/* Task List */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Pending Tasks</div>
                  {tasks.items.map((task) => (
                    <div
                      key={task.id}
                      className="group flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-white to-slate-50 hover:from-blue-50 hover:to-indigo-50 border border-slate-100 hover:border-blue-200 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-900 text-sm truncate mb-1">{task.title}</div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-medium ${
                            task.priority === "High" 
                              ? "bg-red-100 text-red-700 border border-red-200" 
                              : task.priority === "Medium"
                              ? "bg-amber-100 text-amber-700 border border-amber-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}>
                            {task.priority}
                          </span>
                          <span className="text-slate-500">Due: {task.dueDate}</span>
                        </div>
                      </div>
                      <button className="shrink-0 p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 hover:text-emerald-700 border border-emerald-200 hover:border-emerald-300 transition-all duration-200 opacity-0 group-hover:opacity-100">
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <button className="w-full mt-2 py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
                  View All Tasks
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
  );
};

