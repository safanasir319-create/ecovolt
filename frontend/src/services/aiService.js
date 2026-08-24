import api from "./api.js";

export const aiService = {
  getAdvice: () => api.post("/ai/advisor").then((r) => r.data),
};
export default aiService;
