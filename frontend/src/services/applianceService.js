import api from "./api.js";

export const applianceService = {
  list: () => api.get("/appliances").then((r) => r.data),
  create: (payload) => api.post("/appliances", payload).then((r) => r.data.appliance),
  update: (id, payload) => api.put(`/appliances/${id}`, payload).then((r) => r.data.appliance),
  remove: (id) => api.delete(`/appliances/${id}`).then((r) => r.data),
};
export default applianceService;
