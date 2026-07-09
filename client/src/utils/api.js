// API Request Wrapper Helper
const BASE_URL = 'https://navbharat-seva.onrender.com'; // Proxied via Vite config to avoid CORS issue in local dev

// Retrieves the stored token
const getToken = () => localStorage.getItem('token');

// Main request helper
async function request(endpoint, { method = 'GET', body = null, requireAuth = true } = {}) {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (requireAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const config = {
    method,
    headers
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  // Auth API
  register: (name, email, password, role) => 
    request('/api/auth/register', { method: 'POST', body: { name, email, password, role }, requireAuth: false }),
    
  login: (email, password) => 
    request('/api/auth/login', { method: 'POST', body: { email, password }, requireAuth: false }),
    
  getProfile: () => 
    request('/api/auth/profile', { method: 'GET' }),

  // Complaints API
  analyzeImage: (fileName, imageBase64) => 
    request('/api/complaints/analyze', { method: 'POST', body: { fileName, image: imageBase64 }, requireAuth: false }),
    
  checkDuplicates: (category, lat, lng) => 
    request('/api/complaints/check-duplicate', { method: 'POST', body: { category, lat, lng }, requireAuth: false }),
    
  submitComplaint: (complaintData) => 
    request('/api/complaints', { method: 'POST', body: complaintData }),
    
  getComplaints: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.category) query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.userId) query.append('userId', params.userId);
    return request(`/api/complaints?${query.toString()}`, { method: 'GET', requireAuth: false });
  },
  
  getComplaintDetail: (id) => 
    request(`/api/complaints/${id}`, { method: 'GET', requireAuth: false }),
    
  updateComplaintStatus: (id, status, note) => 
    request(`/api/complaints/${id}/status`, { method: 'PATCH', body: { status, note } })
};
