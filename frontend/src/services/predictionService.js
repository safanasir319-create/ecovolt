import api from "./api.js";

export const predictionService = {
  getBillPrediction: () => api.get("/predictions/bill").then((r) => r.data),
};
export default predictionService;
