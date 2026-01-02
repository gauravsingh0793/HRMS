import { Employee } from "../models/Employee.model.js"
import { Department } from "../models/Department.model.js"
import { Leave } from "../models/Leave.model.js"
import { Salary } from "../models/Salary.model.js"
import { Notice } from "../models/Notice.model.js"
import { GenerateRequest } from "../models/GenerateRequest.model.js"
import { Balance } from "../models/Balance.model.js"

export const HandleHRDashboard = async (req, res) => {
    try {
        const employees = await Employee.countDocuments({ organizationID: req.ORGID, status: "Active" })
        const departments = await Department.countDocuments({ organizationID: req.ORGID })
        const leaves = await Leave.countDocuments({ organizationID: req.ORGID, status: "Pending" })
        const requestes = await GenerateRequest.countDocuments({ organizationID: req.ORGID, status: "Pending" })
        const balance = await Balance.find({ organizationID: req.ORGID })
        const notices = await Notice.find({ organizationID: req.ORGID }).sort({ createdAt: -1 }).limit(10).populate("createdby", "firstname lastname")
        
        // Salary aggregations
        const salaries = await Salary.find({ organizationID: req.ORGID })
        const totalPaid = salaries.filter(s => s.status === "Paid").reduce((sum, s) => sum + (s.netpay || 0), 0)
        const totalPending = salaries.filter(s => s.status === "Pending").reduce((sum, s) => sum + (s.netpay || 0), 0)
        const totalDelayed = salaries.filter(s => s.status === "Delayed").reduce((sum, s) => sum + (s.netpay || 0), 0)
        const pendingCount = salaries.filter(s => s.status === "Pending").length
        const delayedCount = salaries.filter(s => s.status === "Delayed").length

        return res.status(200).json({ success: true, data: { employees: employees, departments: departments, leaves: leaves, requestes: requestes, balance: balance, notices: notices, salaryStats: { totalPaid, totalPending, totalDelayed, pendingCount, delayedCount } } })
    }
    catch (error) {
        return res.status(500).json({ success: false, error: error, message: "internal server error" })
    }
}