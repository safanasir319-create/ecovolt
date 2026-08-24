import api from "./api.js";

export const auditorService = {
  getQueue: () => api.get("/auditor/verifications").then((r) => r.data),
  updateVerification: (type, id, payload) =>
    api.patch(`/auditor/verifications/${type}/${id}`, payload).then((r) => r.data.record),
  createRecommendation: (payload) =>
    api.post("/auditor/recommendations", payload).then((r) => r.data.recommendation),
};
export default auditorService;
