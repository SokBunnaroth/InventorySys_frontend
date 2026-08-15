import API from "./axios";
export const getUsers = async () => {
  try {
    const response = await API.get("/user.php");
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const createUser = async (userData) => {
  try {
    const response = await API.post("/user.php", userData);
    return response.data;
  } catch (error) {
    console.error("API Error (createUser):", error);
    throw error;
  }
};

export const updateUser = async (userData) => {
  const response = await fetch("http://localhost/user.php", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const text = await response.text();
  let result = {};
  try {
    result = text ? JSON.parse(text) : {};
  } catch (e) {
    console.error("Server returned non-JSON:", text);
  }

  if (!response.ok) {
    throw new Error(result.error || text || "Failed to update user");
  }
  return result;
};
export const deleteUser = async (userId) => {
  const response = await fetch(`http://localhost/user.php?id=${userId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const text = await response.text();
  let result = {};
  try {
    result = text ? JSON.parse(text) : {};
  } catch (e) {
    console.error("Server returned non-JSON:", text);
  }

  if (!response.ok) {
    throw new Error(result.error || text || "Failed to delete user");
  }
  return result;
};
// នៅក្នុង src/Service/userApi.js

export const getRoles = async () => {
  try {
    const response = await API.get("/role.php");
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};
export const createRole = async (roleData) => {
  try {
    const response = await API.post("/role.php", roleData);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const updateRole = async (roleId, roleData) => {
  try {
    const response = await API.put(`/role.php?id=${roleId}`, roleData);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const deleteRole = async (roleId) => {
  try {
    const response = await API.delete(`/role.php?id=${roleId}`);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};
