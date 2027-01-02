import { api } from "../lib/api";

export const teachersApi = {
  async list(params = {}, signal) {
    const { data } = await api.get("/users/teachers", { params, signal });
    return data;
  },

  async create(payload) {
    const { data } = await api.post("/users/teachers", payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/users/${id}`, payload);
    return data;
  },

  async deactivate(id) {
    const { data } = await api.patch(`/users/${id}/deactivate`);
    return data;
  },

  async reactivate(id) {
    const { data } = await api.patch(`/users/${id}/reactivate`);
    return data;
  },

  async resetPassword(id, payload) {
    const { data } = await api.patch(`/users/${id}/reset-password`, payload);
    return data;
  },
};

export const assignmentsApi = {
  async assignTeacher(payload) {
    const { data } = await api.post("/teacher-assignments", payload);
    return data;
  },

  async removeTeacherAssignment(payload) {
    const { data } = await api.delete("/teacher-assignments", {
      data: payload,
    });
    return data;
  },

  async assignHomeroom(payload) {
    const { data } = await api.post("/homeroom-assignments", payload);
    return data;
  },

  async removeHomeroomAssignment(payload) {
    const { data } = await api.delete("/homeroom-assignments", {
      data: payload,
    });
    return data;
  },
};
