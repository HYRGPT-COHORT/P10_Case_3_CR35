import { request } from "./http";

export function apiGetProjectsByOwner(ownerId) {
  return request(`/api/projects/owner/${ownerId}`);
}

export function apiCreateProject(payload) {
  return request("/api/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
