import { api } from "../lib/api";

export const attendanceEventsApi = {
  async list(params = {}, signal) {
    const { data } = await api.get("/attendance-events", { params, signal });
    return data;
  },

  async create(payload) {
    const { data } = await api.post("/attendance-events", payload);
    return data;
  },
};
