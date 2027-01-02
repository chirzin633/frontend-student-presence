import { api } from "../lib/api";

export const studentsApi = {
  async list(params = {}, signal) {
    const { data } = await api.get("/students", { params, signal });
    return data;
  },

  async get(id, signal) {
    const { data } = await api.get(`/students/${id}`, { signal });
    return data.data;
  },

  async create(formData) {
    const { data } = await api.post("/students", formData);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/students/${id}`, payload);
    return data;
  },

  async deactivate(id) {
    const { data } = await api.patch(`/students/${id}/deactivate`);
    return data;
  },

  async reactivate(id, payload = {}) {
    const { data } = await api.patch(`/students/${id}/reactivate`, payload);
    return data;
  },

  async replaceBarcode(id, payload) {
    const { data } = await api.post(`/students/${id}/replace-barcode`, payload);
    return data;
  },

  async downloadCard(id) {
    const res = await api.get(`/students/${id}/card`, {
      responseType: "blob",
    });

    return res;
  },

  async downloadClassCards(classId) {
    const res = await api.get("/students/cards/bulk", {
      params: { class_id: classId },
      responseType: "blob",
    });

    return res;
  },

  async downloadAllCards() {
    const res = await api.get("/students/cards/all", {
      responseType: "blob",
    });

    return res;
  },

  async listContacts(studentId, signal) {
    const { data } = await api.get(`/students/${studentId}/contacts`, {
      signal,
    });
    return data.data;
  },

  async createContact(studentId, payload) {
    const { data } = await api.post(`/students/${studentId}/contacts`, payload);
    return data;
  },

  async updateContact(studentId, contactId, payload) {
    const { data } = await api.put(
      `/students/${studentId}/contacts/${contactId}`,
      payload,
    );
    return data;
  },

  async deleteContact(studentId, contactId) {
    const { data } = await api.delete(
      `/students/${studentId}/contacts/${contactId}`,
    );
    return data;
  },

  async createPlacement(payload) {
    const { data } = await api.post("/student-placements", payload);
    return data;
  },

  async transfer(studentId, payload) {
    const { data } = await api.post(`/students/${studentId}/transfer`, payload);
    return data;
  },

  async downloadImportTemplate() {
    const res = await api.get("/students/import/template", {
      responseType: "blob",
    });
    return res;
  },

  async downloadBulkUpdateTemplate() {
    const res = await api.get("/students/bulk-update/template", {
      responseType: "blob",
    });
    return res;
  },

  async previewImport(file) {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post("/students/import/preview", formData);
    return data.data;
  },

  async previewBulkUpdate(file) {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post("/students/bulk-update/preview", formData);
    return data.data;
  },

  async confirmImport(validRows) {
    const { data } = await api.post("/students/import/confirm", {
      valid_rows: validRows,
    });
    return data;
  },

  async confirmBulkUpdate(validRows) {
    const { data } = await api.post("/students/bulk-update/confirm", {
      valid_rows: validRows,
    });
    return data;
  },

  async previewBulkPromotion(items) {
    const { data } = await api.post(
      "/student-placements/bulk-promotion/preview",
      { items },
    );
    return data.data;
  },

  async confirmBulkPromotion(payload) {
    const { data } = await api.post(
      "/student-placements/bulk-promotion/confirm",
      payload,
    );
    return data;
  },
};
