import { api } from "../lib/api";
import { buildQuery } from "../lib/utils";

function cleanParams(params = {}) {
  const result = {};

  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      result[key] = value;
    }
  });

  return result;
}

function makeResource(basePath) {
  return {
    async list(params = {}, signal) {
      const { data } = await api.get(`/${basePath}`, {
        params: cleanParams(params),
        signal,
      });

      return data;
    },

    async get(id, signal) {
      const { data } = await api.get(`/${basePath}/${id}`, { signal });
      return data.data;
    },

    async create(payload) {
      const { data } = await api.post(`/${basePath}`, payload);
      return data;
    },

    async update(id, payload) {
      const { data } = await api.put(`/${basePath}/${id}`, payload);
      return data;
    },

    async deactivate(id) {
      const { data } = await api.patch(`/${basePath}/${id}/deactivate`);
      return data;
    },
  };
}

export const academicYearsApi = makeResource("academic-years");
export const gradeLevelsApi = makeResource("grade-levels");
export const majorsApi = makeResource("majors");
export const classesApi = makeResource("classes");
export const schoolCalendarApi = makeResource("school-calendar");
