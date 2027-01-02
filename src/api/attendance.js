import { api } from "../lib/api";

export const attendanceApi = {
  async list(params = {}, signal) {
    const { data } = await api.get("/attendance-records", { params, signal });
    return data;
  },

  async createManual(payload) {
    const { data } = await api.post("/attendance-records", payload);
    return data;
  },

  async listCorrections(recordId, signal) {
    const { data } = await api.get(
      `/attendance-records/${recordId}/corrections`,
      { signal },
    );
    return data.data;
  },

  async createCorrection(recordId, payload) {
    const { data } = await api.post(
      `/attendance-records/${recordId}/corrections`,
      payload,
    );
    return data;
  },
};
