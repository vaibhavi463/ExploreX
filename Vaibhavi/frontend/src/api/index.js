import api from './axiosConfig';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const userApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getUserBlogs: (id, params) => api.get(`/users/${id}/blogs`, { params }),
};

export const blogApi = {
  getBlogs: (params) => api.get('/blogs', { params }),
  getBlogById: (id) => api.get(`/blogs/${id}`),
  createBlog: (data) => api.post('/blogs', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateBlog: (id, data) => api.put(`/blogs/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteBlog: (id) => api.delete(`/blogs/${id}`),
  toggleLike: (id) => api.post(`/blogs/${id}/like`),
  getMyBlogs: (params) => api.get('/blogs/my', { params }),
  uploadImage: (data) => api.post('/blogs/upload-image', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const commentApi = {
  getComments: (blogId) => api.get(`/comments/${blogId}`),
  createComment: (data) => api.post('/comments', data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
};

export const destinationApi = {
  getDestinations: (params) => api.get('/destinations', { params }),
  getDestinationById: (id) => api.get(`/destinations/${id}`),
  createDestination: (data) => api.post('/destinations', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};
