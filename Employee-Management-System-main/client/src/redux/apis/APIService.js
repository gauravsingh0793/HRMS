import axios from "axios";

export const apiService = axios.create({
  baseURL: "http://localhost:5000/",
  headers: {
    "Content-Type": "application/json",
  },
});

// Ensure cookies (JWT) are sent/received by default
apiService.defaults.withCredentials = true;
