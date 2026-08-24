import api from "./api.js";

export const loadSheddingService = {
  calculate: (payload) => api.post("/load-shedding/calculate", payload).then((r) => r.data),
  list: () => api.get("/load-shedding").then((r) => r.data.records),
};
export default loadSheddingService;
