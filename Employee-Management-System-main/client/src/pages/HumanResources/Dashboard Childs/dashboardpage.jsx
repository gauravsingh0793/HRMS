import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarClock,
  DollarSign,
  FilePlus2,
  Globe2,
  ShieldCheck,
  Users,
  Workflow,
  Loader2,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { HandleGetDashboard } from "@/redux/Thunks/DashboardThunk";
import { useToast } from "@/hooks/use-toast";

// Mock data for charts (requires complex backend aggregations)
const headcountTrend = [
  { month: "Jan", headcount: 432, hires: 14, attrition: 6 },
  { month: "Feb", headcount: 438, hires: 18, attrition: 8 },
  { month: "Mar", headcount: 447, hires: 22, attrition: 7 },
  { month: "Apr", headcount: 455, hires: 19, attrition: 6 },
  { month: "May", headcount: 463, hires: 21, attrition: 5 },
  { month: "Jun", headcount: 472, hires: 24, attrition: 7 },
  { month: "Jul", headcount: 478, hires: 20, attrition: 6 },
  { month: "Aug", headcount: 482, hires: 18, attrition: 5 },
];

const recruitmentFunnel = [
  { stage: "Sourced", count: 420 },
  { stage: "Screened", count: 260 },
  { stage: "Interview", count: 142 },
  { stage: "Offer", count: 38 },
  { stage: "Hired", count: 18 },
];

const attendanceByTeam = [
  { team: "Engineering", present: 96, late: 3 },
  { team: "Product", present: 94, late: 4 },
  { team: "Sales", present: 92, late: 5 },
  { team: "Marketing", present: 95, late: 3 },
  { team: "HR", present: 97, late: 2 },
];

const quickActions = [
  { label: "Add employee", icon: Users, route: "/auth/HR/dashboard/employees" },
  { label: "Create requisition", icon: FilePlus2, route: "/auth/HR/dashboard/recruitment" },
  { label: "Publish notice", icon: Globe2, route: "/auth/HR/dashboard/notices" },
  { label: "Run payroll check", icon: ShieldCheck, route: "/auth/HR/dashboard/salaries" },
];

export const HRDashboardPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dashboardState = useSelector((state) => state.dashboardreducer);

  // Fetch dashboard data on mount
  useEffect(() => {
    dispatch(HandleGetDashboard({ apiroute: "GETDATA" }));
  }, [dispatch]);

  // Show error toast if fetch fails
  useEffect(() => {
    if (dashboardState.error?.status) {
      toast({
        variant: "destructive",
        title: "Failed to load dashboard data",
        description: dashboardState.error?.message || "Please try refreshing the page",
      });
    }
  }, [dashboardState.error, toast]);

  // Process dashboard data
  const dashboardData = dashboardState.data || {};
  const isLoading = dashboardState.isLoading;

  // Calculate payroll stats from real salary data
  const payrollSnapshot = useMemo(() => {
    const salaryStats = dashboardData.salaryStats || {};
    const balance = dashboardData.balance || [];
    const availableAmount = balance.reduce((sum, b) => sum + (b.availableamount || 0), 0);
    
    // Format currency helper
    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    };
    
    return [
      { label: "Total paid", value: formatCurrency(salaryStats.totalPaid || 0) },
      { label: "Pending payment", value: formatCurrency(salaryStats.totalPending || 0) },
      { label: "Delayed payment", value: formatCurrency(salaryStats.totalDelayed || 0) },
      { label: "Available balance", value: formatCurrency(availableAmount) },
    ];
  }, [dashboardData]);

  // Process notifications from real notices data
  const notifications = useMemo(() => {
    const notices = dashboardData.notices || [];
    return notices.slice(0, 3).map((notice) => ({
      title: notice.title || "Notice",
      detail: notice.content || notice.description || "No description",
      createdBy: notice.createdby 
        ? `${notice.createdby.firstname || ""} ${notice.createdby.lastname || ""}`.trim()
        : "HR",
      date: notice.createdAt,
    }));
  }, [dashboardData.notices]);

  // Summary cards with real data
  const summaryCards = useMemo(() => [
    { 
      title: "Total employees", 
      value: dashboardData.employees?.toString() || "0", 
      delta: `${dashboardData.employees || 0} active employees`, 
      icon: Users,
      route: "/auth/HR/dashboard/employees"
    },
    { 
      title: "Departments", 
      value: dashboardData.departments?.toString() || "0", 
      delta: "Organizational units", 
      icon: Workflow,
      route: "/auth/HR/dashboard/departments"
    },
    { 
      title: "Leave requests", 
      value: dashboardData.leaves?.toString() || "0", 
      delta: "Pending approvals", 
      icon: CalendarClock,
      route: "/auth/HR/dashboard/leaves"
    },
    { 
      title: "Active requests", 
      value: dashboardData.requestes?.toString() || "0", 
      delta: "Require attention", 
      icon: FilePlus2,
      route: "/auth/HR/dashboard/requests"
    },
  ], [dashboardData]);

  const handleQuickAction = (route) => {
    navigate(route);
  };

  const handleCardClick = (route) => {
    if (route) {
      navigate(route);
    }
  };

  const handleExport = () => {
    toast({
      title: "Export feature",
      description: "Export functionality will be available soon",
    });
  };

  const handlePayrollCheck = () => {
    navigate("/auth/HR/dashboard/salaries");
    toast({
      title: "Navigating to payroll",
      description: "Review salary records and payroll details",
    });
  };

  return (
    <div className="grid gap-6 animate-fade-in-up">
      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-3 text-slate-600">Loading dashboard data...</span>
        </div>
      )}

      {/* Error State */}
      {!isLoading && dashboardState.error?.status && (
        <Card className="frosted-card border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-3 pt-6">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">Failed to load dashboard</p>
              <p className="text-sm text-red-700">{dashboardState.error?.message}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => (
          <Card 
            key={item.title} 
            className="frosted-card border-transparent shadow-lg hover-lift cursor-pointer transition-all duration-300 animate-scale-in"
            onClick={() => handleCardClick(item.route)}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex-1">
                <CardDescription className="text-sm text-slate-500">{item.title}</CardDescription>
                <CardTitle className="text-2xl font-semibold text-slate-900">
                  {isLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                  ) : (
                    item.value
                  )}
                </CardTitle>
              </div>
              <item.icon className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/15 via-emerald-400/15 to-indigo-500/15 p-2 text-blue-600 shadow-[0_10px_30px_rgba(59,130,246,0.15)] flex-shrink-0" />
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium text-emerald-600 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {item.delta}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="frosted-card border-transparent shadow-xl xl:col-span-2">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl">Employee analytics</CardTitle>
                <CardDescription>Headcount momentum with hires vs attrition</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleExport}
                className="hover-lift"
              >
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <ChartContainer
              config={{
                headcount: { label: "Headcount", color: "hsl(217 71% 53%)" },
                hires: { label: "Hires", color: "hsl(160 84% 39%)" },
                attrition: { label: "Attrition", color: "hsl(0 84% 63%)" },
              }}
              className="aspect-[16/7]">
              <LineChart data={headcountTrend} margin={{ left: 12, right: 12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} width={40} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area
                  type="monotone"
                  dataKey="headcount"
                  stroke="hsl(217 71% 53%)"
                  fill="url(#headcount-fill)"
                  strokeWidth={2.4}
                  name="Headcount"
                />
                <Line
                  type="monotone"
                  dataKey="hires"
                  stroke="hsl(160 84% 39%)"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                  name="Hires"
                />
                <Line
                  type="monotone"
                  dataKey="attrition"
                  stroke="hsl(0 84% 63%)"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                  name="Attrition"
                />
                <defs>
                  <linearGradient id="headcount-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="hsl(217 71% 53%)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="hsl(217 71% 53%)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="frosted-card border-transparent shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Recruitment funnel</CardTitle>
            <CardDescription>Weekly pipeline across stages</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ChartContainer
              config={{ funnel: { label: "Candidates", color: "hsl(217 71% 53%)" } }}
              className="aspect-[4/5]">
              <BarChart data={recruitmentFunnel} layout="vertical" margin={{ left: 16, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-slate-200" />
                <XAxis type="number" hide />
                <YAxis dataKey="stage" type="category" tickLine={false} axisLine={false} width={90} />
                <ChartTooltip content={<ChartTooltipContent hideIndicator />} />
                <Bar dataKey="count" radius={[8, 8, 8, 8]} fill="hsl(217 71% 53%)" />
              </BarChart>
            </ChartContainer>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-xs text-slate-500">Time to fill</p>
                <p className="font-semibold text-slate-900">26 days</p>
              </div>
              <div className="rounded-xl bg-slate-50 px-3 py-2">
                <p className="text-xs text-slate-500">Offer acceptance</p>
                <p className="font-semibold text-slate-900">78%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="frosted-card border-transparent shadow-xl lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Attendance overview</CardTitle>
            <CardDescription>Presence and late arrivals by team</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ChartContainer
              config={{ present: { label: "Present", color: "hsl(160 84% 39%)" }, late: { label: "Late", color: "hsl(43 96% 56%)" } }}
              className="aspect-[16/6]">
              <BarChart data={attendanceByTeam} margin={{ left: 12, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200" />
                <XAxis dataKey="team" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} width={36} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="present" fill="hsl(160 84% 39%)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="late" fill="hsl(43 96% 56%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="frosted-card border-transparent shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Payroll snapshot</CardTitle>
            <CardDescription>This cycle at a glance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                    <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
                    <div className="h-4 w-20 bg-slate-200 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            ) : (
              payrollSnapshot.map((row) => (
                <div key={row.label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm hover:bg-slate-100 transition-colors duration-200">
                  <span className="text-slate-600">{row.label}</span>
                  <span className="font-semibold text-slate-900">{row.value}</span>
                </div>
              ))
            )}
            <Button 
              className="w-full hover-lift" 
              variant="default"
              onClick={handlePayrollCheck}
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              Run payroll health check
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="frosted-card border-transparent shadow-xl lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Notifications</CardTitle>
            <CardDescription>Recent HR events and reminders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {notifications.length > 0 ? (
              notifications.map((item, idx) => (
                <div 
                  key={idx} 
                  className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3 hover:bg-slate-100 transition-colors duration-200 cursor-pointer"
                  onClick={() => navigate("/auth/HR/dashboard/notices")}
                >
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_0_6px_rgba(16,185,129,0.18)] animate-pulse" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-sm text-slate-600 line-clamp-2">{item.detail}</p>
                    {item.createdBy && (
                      <p className="text-xs text-slate-500 mt-1">By {item.createdBy}</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-500">
                <p>No recent notifications</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => navigate("/auth/HR/dashboard/notices")}
                >
                  View all notices
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="frosted-card border-transparent shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Quick actions</CardTitle>
            <CardDescription>Move faster with shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 pt-0">
            {quickActions.map((action) => (
              <Button 
                key={action.label} 
                variant="outline" 
                className="justify-start gap-3 hover-lift w-full"
                onClick={() => handleQuickAction(action.route)}
              >
                <action.icon className="h-4 w-4 text-blue-600" />
                {action.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
