import { useEffect, useState, useCallback, useMemo } from "react";
import { apiService } from "@/redux/apis/APIService";
import {
  EmployeesIDsEndPoints,
  HRInterviewEndPoints,
} from "@/redux/apis/APIsEndpoints";
import DataTable from "@/components/common/DataTable.jsx";
import { Button } from "@/components/ui/button.jsx";
import { CelebrationAnimation } from "@/components/common/CelebrationAnimation.jsx";
import { useToast } from "@/hooks/use-toast";
import { UserCheck, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea.jsx";

export function HRInterviewInsightsPage() {
  const { toast } = useToast();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showCelebration, setShowCelebration] = useState(false);

  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    apiService
      .get(HRInterviewEndPoints.GETALL)
      .then((res) => {
        if (!active) return;
        setData(Array.isArray(res.data?.data) ? res.data.data : res.data);
      })
      .catch((e) => {
        if (!active) return;
        setError(e?.response?.data?.message || e.message || "Failed to load");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  // Transform data with status colors and organization name
  const transformedData = useMemo(() => {
    return data.map((interview) => {
      const statusLower = (interview.status || "").toLowerCase();
      let statusColor = "";

      if (statusLower === "pending") {
        statusColor = "bg-yellow-100 text-yellow-700 border-yellow-300";
      } else if (statusLower === "completed") {
        statusColor = "bg-green-100 text-green-700 border-green-300";
      } else if (statusLower === "canceled" || statusLower === "cancelled") {
        statusColor = "bg-red-100 text-red-700 border-red-300";
      }

      return {
        ...interview,
        statusColor,
        interviewDate: interview.interviewdate
          ? new Date(interview.interviewdate).toLocaleString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "-",
        responseDate: interview.responsedate
          ? new Date(interview.responsedate).toLocaleString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "-",
        organizationID:
          interview.organizationID &&
          /^[0-9a-fA-F]{24}$/.test(interview.organizationID)
            ? "HR Nexus"
            : interview.organizationID || "HR Nexus",
      };
    });
  }, [data]);

  const loadLookups = useCallback(async () => {
    try {
      const [appRes, empRes] = await Promise.all([
        apiService.get("/api/v1/applicant/all", { withCredentials: true }),
        apiService.get(EmployeesIDsEndPoints.GETALL, { withCredentials: true }),
      ]);
      const appRows = Array.isArray(appRes.data?.data)
        ? appRes.data.data
        : appRes.data;
      const empRows = Array.isArray(empRes.data?.data)
        ? empRes.data.data
        : empRes.data;
      setApplicants(Array.isArray(appRows) ? appRows : []);
      setEmployees(Array.isArray(empRows) ? empRows : []);
    } catch {
      setApplicants([]);
      setEmployees([]);
    }
  }, []);

  const openModal = (row) => {
    setModal({
      mode: "edit",
      row,
      status: row.status || "Pending",
      feedback: row.feedback || "",
      date: row.interviewdate
        ? new Date(row.interviewdate).toISOString().slice(0, 16)
        : "",
      submitting: false,
      applicantID: row.applicant?._id || "",
      interviewerID: row.interviewer?._id || "",
    });
  };

  const openCreate = async () => {
    await loadLookups();
    setModal({
      mode: "create",
      row: null,
      status: "Pending",
      feedback: "",
      date: "",
      submitting: false,
      applicantName: "",
      applicantEmail: "",
      interviewerID: "",
    });
  };

  const closeModal = () => setModal(null);

  const submitUpdate = async () => {
    if (!modal?.row) return;
    setModal((m) => ({ ...m, submitting: true }));
    try {
      const UpdatedData = {
        status: modal.status,
        feedback: modal.feedback,
      };
      if (modal.date) {
        UpdatedData.interviewdate = new Date(modal.date);
      }
      await apiService.patch(
        HRInterviewEndPoints.UPDATE,
        {
          interviewID: modal.row._id,
          UpdatedData,
        },
        { withCredentials: true }
      );
      closeModal();
      setShowCelebration(true);
      toast({
        title: "Interview updated!",
        description: "The interview record has been updated successfully.",
      });
      load();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Failed to update",
        description:
          e?.response?.data?.message ||
          e.message ||
          "Failed to update interview record",
      });
      setModal((m) => ({ ...m, submitting: false }));
    }
  };

  const submitCreate = async () => {
    if (
      !modal?.applicantName ||
      !modal?.applicantEmail ||
      !modal?.interviewerID
    ) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Applicant name, email, and interviewer are required",
      });
      return;
    }
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(modal.applicantEmail)) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please enter a valid email address",
      });
      return;
    }
    setModal((m) => ({ ...m, submitting: true }));
    try {
      await apiService.post(
        HRInterviewEndPoints.CREATE,
        {
          applicantName: modal.applicantName,
          applicantEmail: modal.applicantEmail,
          interviewerID: modal.interviewerID,
          interviewDate: modal.date || undefined,
        },
        { withCredentials: true }
      );
      closeModal();
      setShowCelebration(true);
      toast({
        title: "Interview scheduled!",
        description: "The interview has been scheduled successfully.",
      });
      load();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Failed to schedule",
        description:
          e?.response?.data?.message ||
          e.message ||
          "Failed to schedule interview",
      });
      setModal((m) => ({ ...m, submitting: false }));
    }
  };

  return (
    <>
      <CelebrationAnimation
        show={showCelebration}
        onComplete={() => setShowCelebration(false)}
        message={
          modal?.mode === "create"
            ? "Interview Scheduled!"
            : "Interview Updated!"
        }
      />
      <div className="w-full mx-auto flex flex-col gap-6 animate-fade-in-up">
        {/* Header Card */}
        <Card className="frosted-card border-transparent shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/15 via-orange-400/15 to-red-500/15">
                  <UserCheck className="w-8 h-8 text-amber-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-slate-900">
                    Interview Management
                  </CardTitle>
                  <CardDescription className="text-base mt-1">
                    Schedule and manage candidate interviews
                  </CardDescription>
                </div>
              </div>
              {loading && (
                <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
              )}
            </div>
          </CardHeader>
        </Card>

        <DataTable
          title="Interview Insights"
          description={`${data.length} interview${
            data.length !== 1 ? "s" : ""
          } in the system`}
          data={transformedData}
          loading={loading}
          error={error}
          onRefresh={load}
          onCreate={openCreate}
          createLabel="Schedule Interview"
          cardClassName="m-0 w-full frosted-card border-transparent shadow-lg"
          renderActions={(row) => (
            <Button
              size="sm"
              variant="outline"
              onClick={() => openModal(row)}
              className="hover-lift"
            >
              Update
            </Button>
          )}
        />

        {/* Modern Dialog */}
        <Dialog open={!!modal} onOpenChange={closeModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                {modal?.mode === "create"
                  ? "Schedule Interview"
                  : "Update Interview"}
              </DialogTitle>
              <DialogDescription>
                {modal?.mode === "create"
                  ? "Create a new interview schedule for a candidate"
                  : "Update interview details and feedback"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {modal?.mode === "create" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="applicantName"
                      className="text-base font-semibold"
                    >
                      Applicant Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="applicantName"
                      type="text"
                      placeholder="Enter applicant full name"
                      value={modal.applicantName}
                      onChange={(e) =>
                        setModal((m) => ({
                          ...m,
                          applicantName: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="applicantEmail"
                      className="text-base font-semibold"
                    >
                      Applicant Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="applicantEmail"
                      type="email"
                      placeholder="applicant@example.com"
                      value={modal.applicantEmail}
                      onChange={(e) =>
                        setModal((m) => ({
                          ...m,
                          applicantEmail: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="interviewer"
                      className="text-base font-semibold"
                    >
                      Interviewer <span className="text-red-500">*</span>
                    </Label>
                    <select
                      id="interviewer"
                      className="flex h-11 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      value={modal.interviewerID}
                      onChange={(e) =>
                        setModal((m) => ({
                          ...m,
                          interviewerID: e.target.value,
                        }))
                      }
                      required
                    >
                      <option value="">Select HR interviewer</option>
                      {employees.map((e) => (
                        <option key={e._id} value={e._id}>
                          {`${e.firstname || ""} ${e.lastname || ""}`.trim()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="font-semibold text-slate-900">
                    Applicant: {modal?.row.applicant?.firstname || ""}{" "}
                    {modal?.row.applicant?.lastname || ""}
                  </p>
                  {modal?.row.applicant?.appliedrole && (
                    <p className="text-sm text-slate-600 mt-1">
                      Position: {modal.row.applicant.appliedrole}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status" className="text-base font-semibold">
                    Status
                  </Label>
                  <select
                    id="status"
                    className="flex h-11 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    value={modal?.status}
                    onChange={(e) =>
                      setModal((m) => ({ ...m, status: e.target.value }))
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Canceled">Canceled</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date" className="text-base font-semibold">
                    Interview Date & Time
                  </Label>
                  <Input
                    id="date"
                    type="datetime-local"
                    className="h-11"
                    value={modal?.date}
                    onChange={(e) =>
                      setModal((m) => ({ ...m, date: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback" className="text-base font-semibold">
                  Feedback / Notes
                </Label>
                <Textarea
                  id="feedback"
                  rows={4}
                  className="border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                  value={modal?.feedback || ""}
                  onChange={(e) =>
                    setModal((m) => ({ ...m, feedback: e.target.value }))
                  }
                  placeholder="Add feedback or notes about the interview..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                variant="outline"
                type="button"
                onClick={closeModal}
                disabled={modal?.submitting}
                className="hover-lift"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={modal?.mode === "create" ? submitCreate : submitUpdate}
                disabled={
                  modal?.submitting ||
                  (modal?.mode === "create" &&
                    (!modal?.applicantName ||
                      !modal?.applicantEmail ||
                      !modal?.interviewerID))
                }
                className="hover-lift"
              >
                {modal?.submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {modal?.mode === "create" ? "Scheduling..." : "Saving..."}
                  </>
                ) : modal?.mode === "create" ? (
                  "Schedule Interview"
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
