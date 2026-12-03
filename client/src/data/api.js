//export const API_BASE_URL =//
  //import.meta.env.VITE_API_URL || "http://localhost:8000/api";//

  const rawUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const cleaned = rawUrl.replace(/\/+$/, "");

export const API_BASE_URL = cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
