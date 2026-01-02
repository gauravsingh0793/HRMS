import { Department } from "../models/Department.model.js";
import { Employee } from "../models/Employee.model.js";
import { Organization } from "../models/Organization.model.js";
import { Attendance } from "../models/Attendance.model.js";

export const HandleAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ organizationID: req.ORGID })
      .populate("department", "name")
      .select(
        "firstname lastname email contactnumber department attendance notice salary leaverequest generaterequest isverified status"
      );

    // Get today's date at midnight for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch attendance records for all employees for today
    const employeeIds = employees.map((emp) => emp._id);
    const attendanceRecords = await Attendance.find({
      employee: { $in: employeeIds },
      organizationID: req.ORGID,
    }).select("employee status attendancelog");

    // Create a map of employee attendance status
    const attendanceMap = {};
    attendanceRecords.forEach((record) => {
      // Check if there's a log entry for today
      const todayLog = record.attendancelog.find((log) => {
        const logDate = new Date(log.logdate);
        logDate.setHours(0, 0, 0, 0);
        return logDate.getTime() === today.getTime();
      });

      if (todayLog) {
        attendanceMap[record.employee.toString()] = todayLog.logstatus;
      } else {
        attendanceMap[record.employee.toString()] =
          record.status || "Not Specified";
      }
    });

    // Add attendance status to each employee
    const employeesWithAttendance = employees.map((emp) => {
      const empObj = emp.toObject();
      const attendanceStatus =
        attendanceMap[emp._id.toString()] || "Not Specified";

      // Set status based on attendance
      if (attendanceStatus === "Present") {
        empObj.status = "Active";
      } else if (
        attendanceStatus === "Absent" ||
        attendanceStatus === "Not Specified"
      ) {
        empObj.status = "Inactive";
      }

      empObj.attendanceStatus = attendanceStatus;
      return empObj;
    });

    return res.status(200).json({
      success: true,
      data: employeesWithAttendance,
      type: "AllEmployees",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error, message: "internal server error" });
  }
};

export const HandleAllEmployeesIDS = async (req, res) => {
  try {
    const employees = await Employee.find({ organizationID: req.ORGID })
      .populate("department", "name")
      .select("firstname lastname department");
    return res
      .status(200)
      .json({ success: true, data: employees, type: "AllEmployeesIDS" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error, message: "internal server error" });
  }
};

export const HandleEmployeeByHR = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const employee = await Employee.findOne({
      _id: employeeId,
      organizationID: req.ORGID,
    }).select(
      "firstname lastname email contactnumber department attendance notice salary leaverequest generaterequest status"
    );

    if (!employee) {
      return res
        .status(404)
        .json({ success: false, message: "employee not found" });
    }

    return res
      .status(200)
      .json({ success: true, data: employee, type: "GetEmployee" });
  } catch (error) {
    return res
      .status(404)
      .json({ success: false, error: error, message: "employee not found" });
  }
};

export const HandleEmployeeByEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOne({
      _id: req.EMid,
      organizationID: req.ORGID,
    })
      .populate("department", "name")
      .select(
        "firstname lastname email contactnumber department attendance notice salary leaverequest generaterequest status isverified profileimage"
      );

    if (!employee) {
      return res
        .status(404)
        .json({ success: false, message: "employee not found" });
    }

    return res.json({
      success: true,
      message: "Employee Data Fetched Successfully",
      data: employee,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: "Internal Server Error",
      error: error,
    });
  }
};

export const HandleEmployeeUpdate = async (req, res) => {
  try {
    const { employeeId, updatedEmployee } = req.body;

    const checkeemployee = await Employee.findById(employeeId);

    if (!checkeemployee) {
      return res
        .status(404)
        .json({ success: false, message: "employee not found" });
    }

    const payload = { ...updatedEmployee };

    // Handle profile image upload if present
    if (payload.profileimage && !payload.profileimage.startsWith("http")) {
      try {
        console.log("Attempting to upload Employee profile image...");
        const { uploadImage } = await import("../utils/cloudinary.js");
        const url = await uploadImage(
          payload.profileimage,
          "hr-nexus/employees"
        );
        if (url) {
          payload.profileimage = url;
          console.log("Employee profile image uploaded successfully:", url);
        } else {
          console.error("Image upload returned no URL");
          return res.status(400).json({
            success: false,
            message: "Image upload returned no URL",
          });
        }
      } catch (err) {
        console.error("Employee Image upload error:", err);
        return res.status(400).json({
          success: false,
          message: "Image upload failed",
          error: err?.message || String(err),
        });
      }
    }

    const employee = await Employee.findByIdAndUpdate(employeeId, payload, {
      new: true,
    }).select(
      "firstname lastname email contactnumber department status profileimage"
    );
    return res.status(200).json({ success: true, data: employee });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error, message: "internal server error" });
  }
};

// HR-only update for employee details and status
export const HandleEmployeeUpdateByHR = async (req, res) => {
  try {
    const { employeeId, updatedEmployee } = req.body;

    if (!employeeId || !updatedEmployee) {
      return res.status(400).json({
        success: false,
        message: "Missing employeeId or updatedEmployee",
      });
    }

    const existing = await Employee.findOne({
      _id: employeeId,
      organizationID: req.ORGID,
    });

    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "employee not found" });
    }

    // Whitelist fields HR is allowed to change
    const allowed = {};
    if (typeof updatedEmployee.firstname === "string")
      allowed.firstname = updatedEmployee.firstname;
    if (typeof updatedEmployee.lastname === "string")
      allowed.lastname = updatedEmployee.lastname;
    if (typeof updatedEmployee.contactnumber === "string")
      allowed.contactnumber = updatedEmployee.contactnumber;
    if (updatedEmployee.department)
      allowed.department = updatedEmployee.department;
    if (
      updatedEmployee.status &&
      ["Active", "Inactive"].includes(updatedEmployee.status)
    ) {
      allowed.status = updatedEmployee.status;
    }

    const employee = await Employee.findByIdAndUpdate(
      employeeId,
      { $set: allowed },
      { new: true }
    ).select("firstname lastname email contactnumber department status");

    return res
      .status(200)
      .json({ success: true, data: employee, type: "EmployeeUpdatedByHR" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error, message: "internal server error" });
  }
};

export const HandleEmployeeDelete = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const employee = await Employee.findOne({ _id: employeeId });

    if (!employee) {
      return res
        .status(404)
        .json({ success: false, message: "employee not found" });
    }

    const department = await Department.findById(employee.department);

    if (department) {
      department.employees.splice(department.employees.indexOf(employeeId), 1);
      await department.save();
    }

    const organization = await Organization.findById(employee.organizationID);

    if (!organization) {
      return res
        .status(404)
        .json({ success: false, message: "organization not found" });
    }

    organization.employees.splice(
      organization.employees.indexOf(employeeId),
      1
    );

    await organization.save();
    await employee.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
      type: "EmployeeDelete",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error, message: "internal server error" });
  }
};
