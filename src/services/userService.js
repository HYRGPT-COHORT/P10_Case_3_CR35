import axiosInstance from './axiosInstance';

const USERS_PATH = '/api/users';

export const getAllUsers = async () => {
  try {
    return await axiosInstance.get(USERS_PATH);
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};

export const createUser = async (user) => {
  try {
    return await axiosInstance.post(`${USERS_PATH}/register`, user);
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

export const loginUser = async (email, password, role) => {
  try {
    console.log('Login attempt:', { email, role, endpoint: `${USERS_PATH}/login` });
    const response = await axiosInstance.post(`${USERS_PATH}/login`, { email, password, role });
    console.log('Login response:', response);
    return response;
  } catch (error) {
    console.error('Login error - Status:', error.response?.status);
    console.error('Login error - Data:', error.response?.data);
    console.error('Login error - Full:', error);
    throw error;
  }
};

export const getUserById = async (userId) => {
  try {
    return await axiosInstance.get(`${USERS_PATH}/${userId}`);
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    throw error;
  }
};

export const getIssuesByUserId = async (userId) => {
  try {
    return await axiosInstance.get(`${USERS_PATH}/${userId}/issues`);
  } catch (error) {
    console.error(`Error fetching issues for user ${userId}:`, error);
    throw error;
  }
};

export const getIssuesByUsername = async (username) => {
  try {
    return await axiosInstance.get(
      `${USERS_PATH}/username/${encodeURIComponent(username)}/issues`
    );
  } catch (error) {
    console.error(`Error fetching issues for username "${username}":`, error);
    throw error;
  }
};