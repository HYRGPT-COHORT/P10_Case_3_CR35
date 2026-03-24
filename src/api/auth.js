import { request } from "./http";

export function apiSignup(payload) {
  return request("/api/users/signup", { method: "POST", body: JSON.stringify(payload) });
}

export function apiLogin(payload) {
  return request("/api/users/login", { method: "POST", body: JSON.stringify(payload) });
}
