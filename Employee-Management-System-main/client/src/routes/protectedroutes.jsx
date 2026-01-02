import { Navigate, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import {
  HandleGetEmployees,
  HandleEmployeeLogout,
} from "../redux/Thunks/EmployeeThunk";
import { useToast } from "../hooks/use-toast.js";
export const ProtectedRoutes = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.employeereducer);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    dispatch(HandleGetEmployees({ apiroute: "CHECKELOGIN" }));
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/" />;

  return <main className="min-h-screen flex flex-col">{children}</main>;
};
