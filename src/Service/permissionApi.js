import API from "./axios";

// ទាញយកទិន្នន័យ Permissions ទាំងអស់
export const getPermissions = async () => {
  try {
    const response = await API.get("/permission.php");
    console.log("API Response Data:", response.data); // មើលក្នុង Console របស់ Browser (F12)

    // ប្រសិនបើ API  trả មកជា Array ស្រាប់
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// បង្កើត ឬ កែប្រែ Permission (POST / PUT)
export const savePermission = async (payload, isEdit) => {
  try {
    const endpoint = "/permission.php";
    const response = isEdit
      ? await API.put(endpoint, payload)
      : await API.post(endpoint, payload);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// លុប Permission (DELETE)
export const deletePermission = async (permissionId) => {
  try {
    const response = await API.delete(`/permission.php?id=${permissionId}`);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};
