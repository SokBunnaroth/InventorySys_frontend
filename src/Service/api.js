// Point BASE_URL to your server root
const BASE_URL = "http://localhost";

export async function apiRequest(endpoint, method = "GET", data = null) {
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  // Ensures clean URL joining regardless of leading slashes
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
  
  const response = await fetch(`${BASE_URL}/${cleanEndpoint}`, options);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "An error occurred.");
  }

  return result;
}