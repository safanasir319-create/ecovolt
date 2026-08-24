import api from "./api.js";

export const energyService = {
  list: () => api.get("/energy").then((r) => r.data.records),
  get: (id) => api.get(`/energy/${id}`).then((r) => r.data.record),
  create: (payload) => api.post("/energy", payload).then((r) => r.data.record),
  update: (id, payload) => api.put(`/energy/${id}`, payload).then((r) => r.data.record),
  remove: (id) => api.delete(`/energy/${id}`).then((r) => r.data),
};
export default energyService;
