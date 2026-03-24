import { request } from "./http";

export function apiGetIssuesByProject(projectId) {
  return request(`/api/projects/${projectId}/issues`);
}

export function apiGetIssuesByAssignee(assigneeId) {

  return request(`/api/users/${assigneeId}/issues`);
}

export function apiGetIssueById(issueId) {
  return request(`/api/issues/${issueId}`);
}

export function apiCreateIssue(payload) {
  return request("/api/issues", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function apiUpdateIssue(issueId, payload) {
  return request(`/api/issues/${issueId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function apiUpdateIssueStatus(issueId, status) {
  return request(`/api/issues/${issueId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function apiGetUsers() {
  return request("/api/users");
}
