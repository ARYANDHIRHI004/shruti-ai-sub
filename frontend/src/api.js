import axios from "axios";
import { BASE_URL } from "./config";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
});

export default api;
