import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import DataTable from "@/components/common/DataTable.jsx";
import { HandleGetHREmployees } from "@/redux/Thunks/HREmployeesThunk.js";
import {
  AddEmployeesDialogBox,
  DeleteEmployeeDialogBox,
  EmployeeDetailsDialogBox,
} from "@/components/common/Dashboard/dialogboxes.jsx";
import { CelebrationAnimation } from "@/components/common/CelebrationAnimation.jsx";
import { useToast } from "@/hooks/use-toast";
import { Users, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const HREmployeesPage = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const HREmployeesState = useSelector((state) => state.HREmployeesPageReducer);
  const [addOpen, setAddOpen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastOperation, setLastOperation] = useState(null);
  const [celebrationMessage, setCelebrationMessage] =
    useState("Employee Added!");

  useEffect(() => {
    dispatch(HandleGetHREmployees({ apiroute: "GETALL" }));
  }, [dispatch]);

  useEffect(() => {
    if (HREmployeesState.fetchData) {
      dispatch(HandleGetHREmployees({ apiroute: "GETALL" }));
    }
  }, [HREmployeesState.fetchData, dispatch]);

  // Show celebration on successful employee creation or deletion
  useEffect(() => {
    if (
      HREmployeesState.success &&
      HREmployeesState.fetchData &&
      lastOperation
    ) {
      if (lastOperation === "remove") {
        setCelebrationMessage("Employee Removed!");
        toast({
          title: "Employee removed successfully!",
          description: "The employee has been removed from the system.",
        });
      } else if (lastOperation === "add") {
        setCelebrationMessage("Employee Added!");
        toast({
          title: "Employee added successfully!",
          description: "The employee has been created and added to the system.",
        });
      }
      setShowCelebration(true);
      setLastOperation(null);
    }
  }, [
    HREmployeesState.success,
    HREmployeesState.fetchData,
    toast,
    lastOperation,
  ]);

  const rows = useMemo(() => {
    const list = Array.isArray(HREmployeesState.data)
      ? HREmployeesState.data
      : [];
    return list.map((item) => ({
      _id: item._id,
      name: `${item.firstname || ""} ${item.lastname || ""}`.trim() || "-",
      email: item.email || "-",
      department: item.department?.name || "Not specified",
      contact: item.contactnumber || "-",
      status: item.status || "Active",
      statusColor:
        item.status === "Active"
          ? "bg-emerald-100 text-emerald-700 border-emerald-200"
          : item.status === "Inactive"
          ? "bg-red-100 text-red-700 border-red-200"
          : "bg-slate-100 text-slate-700 border-slate-200",
    }));
  }, [HREmployeesState.data]);

  const columns = useMemo(
    () => [
      { key: "name", label: "Full Name" },
      { key: "email", label: "Email" },
      { key: "department", label: "Department" },
      { key: "contact", label: "Contact Number" },
      { key: "status", label: "Status" },
    ],
    []
  );

  const errorMessage = HREmployeesState.error?.status
    ? HREmployeesState.error?.message
    : "";

  return (
    <>
      <CelebrationAnimation
        show={showCelebration}
        onComplete={() => setShowCelebration(false)}
        message={celebrationMessage}
      />
      <div className="employee-page-content w-full mx-auto flex flex-col gap-6 animate-fade-in-up">
        {/* Header Card */}
        <Card className="frosted-card border-transparent shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/15 via-emerald-400/15 to-indigo-500/15">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-slate-900">
                    Employee Management
                  </CardTitle>
                  <CardDescription className="text-base mt-1">
                    Manage your organization's employees and their information
                  </CardDescription>
                </div>
              </div>
              {HREmployeesState.isLoading && (
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Data Table */}
        <DataTable
          title="Employees"
          description={`${rows.length} employee${
            rows.length !== 1 ? "s" : ""
          } in your organization`}
          data={rows}
          columns={columns}
          loading={HREmployeesState.isLoading}
          error={errorMessage}
          cardClassName="m-0 w-full frosted-card border-transparent shadow-lg"
          onRefresh={() =>
            dispatch(HandleGetHREmployees({ apiroute: "GETALL" }))
          }
          onCreate={() => setAddOpen(true)}
          createLabel="Add Employee"
          renderActions={(row) => (
            <div className="flex gap-2">
              <EmployeeDetailsDialogBox EmployeeID={row._id} />
              <DeleteEmployeeDialogBox
                EmployeeID={row._id}
                onDelete={() => setLastOperation("remove")}
              />
            </div>
          )}
        />
        <AddEmployeesDialogBox
          open={addOpen}
          onOpenChange={setAddOpen}
          onAdd={() => setLastOperation("add")}
          hideTrigger
        />
      </div>
    </>
  );
};
