import api from "./api.js";

export const solarService = {
  calculate: (payload) => api.post("/solar/calculate", payload).then((r) => r.data),
  list: () => api.get("/solar").then((r) => r.data.assessments),
};
export default solarService;
