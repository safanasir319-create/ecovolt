import api from "./api.js";

export const billService = {
  list: (params) => api.get("/bills", { params }).then((r) => r.data.bills),
  get: (id) => api.get(`/bills/${id}`).then((r) => r.data.bill),
  create: (payload) => api.post("/bills", payload).then((r) => r.data.bill),
  update: (id, payload) => api.put(`/bills/${id}`, payload).then((r) => r.data.bill),
  remove: (id) => api.delete(`/bills/${id}`).then((r) => r.data),
};
export default billService;
