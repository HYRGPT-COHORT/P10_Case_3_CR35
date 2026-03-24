export async function request(path, options = {}) {
  try {
    console.log("API Request:", options.method || "GET", path);
    
    // Get authorization token from localStorage
    let token =
      localStorage.getItem('authToken') ||
      localStorage.getItem('token') ||
      localStorage.getItem('accessToken');

    if (!token) {
      try {
        const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
        token =
          savedUser?.token ||
          savedUser?.accessToken ||
          savedUser?.jwtToken ||
          null;
      } catch {
        token = null;
      }
    }
    
    // Build headers
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    
    // Add Authorization header if token exists
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const res = await fetch(path, {
      headers,
      ...options,
    });

    console.log("API Response Status:", res.status, res.statusText);

    const contentType = res.headers.get("content-type") || "";
    const body = contentType.includes("application/json") ? await res.json() : await res.text();

    console.log("API Response Body:", body);

    if (!res.ok) {
      const msg = typeof body === "string" ? body : (body.message || `HTTP ${res.status}: Request failed`);
      console.error("API Error:", msg);
      throw new Error(msg);
    }
    return body;
  } catch (err) {
    console.error("API Exception:", err.message);
    throw err;
  }
}
