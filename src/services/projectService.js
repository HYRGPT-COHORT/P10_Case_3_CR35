import axiosInstance from './axiosInstance';

const PROJECTS_PATH = '/api/projects';

export const getAllProjects = async () => {
  try {
    return await axiosInstance.get(PROJECTS_PATH);
  } catch (error) {
    console.error('Error fetching all projects:', error);
    throw error;
  }
};
 

export const createProject = async (formData) => {
  const payload = {
    projectName: (formData.projectName ?? "").trim(),
    ownerId: Number(formData.ownerId), 
    startDate: formData.startDate,     
    endDate: formData.endDate,         
  };

  try {
    const response = await axiosInstance.post("/api/projects", payload);
    return response.data;
  } catch (error) {
    console.error("Error creating project:", error.response?.data || error.message);
    throw error;
  }
};

export const getProjectById = async (projectId) => {
  try {
    return await axiosInstance.get(`${PROJECTS_PATH}/${projectId}`);
  } catch (error) {
    console.error(`Error fetching project ${projectId}:`, error);
    throw error;
  }
};

export const updateProjectById = async (projectId, updatedProject) => {
  try {
    return await axiosInstance.put(`${PROJECTS_PATH}/${projectId}`, updatedProject);
  } catch (error) {
    console.error(`Error updating project ${projectId}:`, error);
    throw error;
  }
};

export const deleteProjectById = async (projectId) => {
  try {
    return await axiosInstance.delete(`${PROJECTS_PATH}/${projectId}`);
  } catch (error) {
    console.error(`Error deleting project ${projectId}:`, error);
    throw error;
  }
};

export const getIssuesByProjectId = async (projectId) => {
  try {
    return await axiosInstance.get(`${PROJECTS_PATH}/${projectId}/issues`);
  } catch (error) {
    console.error(`Error fetching issues for project ${projectId}:`, error);
    throw error;
  }
};

export const getIssuesByProjectName = async (projectName) => {
  try {
    return await axiosInstance.get(
      `${PROJECTS_PATH}/projectName/${encodeURIComponent(projectName)}/issues`
    );
  } catch (error) {
    console.error(`Error fetching issues for project "${projectName}":`, error);
    throw error;
  }
};

export const getProjectsByOwnerId = async (ownerId) => {
  try {
    return await axiosInstance.get(`${PROJECTS_PATH}/owner/${ownerId}`);
  } catch (error) {
    console.error(`Error fetching projects for owner ${ownerId}:`, error);
    throw error;
  }
};