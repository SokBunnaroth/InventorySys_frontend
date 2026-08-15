const API_URL = "http://localhost/role.php";

export const getRoles = async () => {
  const response = await fetch(API_URL);
  const text = await response.text();
  let result = [];
  try {
    result = text ? JSON.parse(text) : [];
  } catch (e) {
    console.error("Server returned non-JSON:", text);
  }
  if (!response.ok) throw new Error(result.error || "Failed to fetch roles");
  return result;
};

export const createRole = async (roleData) => {
  const response = await API.post("/role.php", {
    role_name: roleData.name, // Mapping ពី name ទៅ role_name
    status: roleData.status,
    created_at: new Date().toISOString().slice(0, 19).replace("T", " "), // បង្កើតកាលបរិច្ឆេទបច្ចុប្បន្ន YYYY-MM-DD HH:MM:SS
  });
  return response.data;
};
export const deleteRole = async (id) => {
  try {
    const response = await axios.delete(`http://localhost/role.php?id=${id}`);
    return response.data;
  } catch (error) {
    // បោះសារ error ដែលបានផ្ញើមកពី PHP ទៅមុខទៀត
    throw new Error(error.response?.data?.error || "Failed to delete role.");
  }
};
