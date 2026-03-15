// src/api.js  — All calls to the Express/MongoDB backend

const BASE = "/api";

// ── Token helpers ──────────────────────────────────────────
export const saveToken  = (t) => localStorage.setItem("vg_token", t);
export const getToken   = ()  => localStorage.getItem("vg_token");
export const clearToken = ()  => localStorage.removeItem("vg_token");

const headers = () => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

const req = async (method, path, body) => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// ── Auth ───────────────────────────────────────────────────
export const register = (body) => req("POST", "/auth/register", body);
export const login    = (body) => req("POST", "/auth/login", body);
export const getMe    = ()     => req("GET",  "/auth/me");

// ── Stations ───────────────────────────────────────────────
export const getStations   = ()         => req("GET",    "/stations");
export const getStation    = (id)       => req("GET",    `/stations/${id}`);
export const createStation = (body)     => req("POST",   "/stations", body);
export const updateStation = (id, body) => req("PUT",    `/stations/${id}`, body);
export const deleteStation = (id)       => req("DELETE", `/stations/${id}`);

// ── Bookings ───────────────────────────────────────────────
export const getMyBookings    = ()         => req("GET",  "/bookings/my");
export const getAllBookings    = ()         => req("GET",  "/bookings");
export const checkSlot        = (body)     => req("POST", "/bookings/check", body);
export const createBooking    = (body)     => req("POST", "/bookings", body);
export const updateBookingStatus = (id, status) => req("PUT", `/bookings/${id}/status`, { status });
export const getAnalytics     = ()         => req("GET",  "/bookings/analytics/summary");

// ── Reviews ────────────────────────────────────────────────
export const getReviews   = (stationId) => req("GET",  `/reviews/${stationId}`);
export const createReview = (body)      => req("POST", "/reviews", body);

// ── Users ──────────────────────────────────────────────────
export const getAllUsers    = ()         => req("GET", "/users");
export const toggleLike    = (stationId) => req("PUT", `/users/like/${stationId}`);
