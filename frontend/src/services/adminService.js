import api from "./api.js";

export const adminService = {
  listUsers: () => api.get("/admin/users").then((r) => r.data.users),
  createUser: (payload) => api.post("/admin/users", payload).then((r) => r.data.user),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload).then((r) => r.data.user),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  getAnalytics: () => api.get("/admin/analytics").then((r) => r.data.analytics),
  getAuditLogs: () => api.get("/admin/audit-logs").then((r) => r.data.logs),
};
export default adminService;
