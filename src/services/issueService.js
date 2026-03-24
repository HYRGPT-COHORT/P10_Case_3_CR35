import axiosInstance from './axiosInstance';

const ISSUES_PATH = '/api/issues'; 

const getUserId = (user) => {
  if (user?.userId != null) return Number(user.userId);
  if (user?.id != null) return Number(user.id);
  return null;
};

export const getAllIssues = async () => {
  const res = await axiosInstance.get(ISSUES_PATH);
  return res.data;
};

export const createIssue = async (issue) => {
  const res = await axiosInstance.post(ISSUES_PATH, issue);
  return res.data;
};

export const getIssueById = async (id) => {
  const res = await axiosInstance.get(`${ISSUES_PATH}/${id}`);
  return res.data;
};

export const updateIssueById = async (id, updatedIssue) => {
  const res = await axiosInstance.put(`${ISSUES_PATH}/${id}`, updatedIssue);
  return res.data;
};

export const updateIssueStatusById = async (id, status) => {
  const res = await axiosInstance.patch(`${ISSUES_PATH}/${id}/status`, { status });
  return res.data;
};

export const getIssuesByProjectId = async (projectId) => {
  const res = await axiosInstance.get(`${ISSUES_PATH}/project/${projectId}`);
  return res.data;
};

export const getIssuesByOwnerId = async (ownerId) => {
  const res = await axiosInstance.get(`${ISSUES_PATH}/owner/${ownerId}`);
  return res.data;
};

export const getIssuesForAssignee = async (user) => {
  const assigneeId = getUserId(user);
  if (!assigneeId || Number.isNaN(assigneeId)) {
    throw new Error('Invalid assignee id');
  }

  const res = await axiosInstance.get(`${ISSUES_PATH}/assignee/${assigneeId}`);
  return res.data;
};

