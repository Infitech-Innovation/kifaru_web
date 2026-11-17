import { api } from "@/lib/axios";

type BlockedDatePayload = Record<string, unknown>;
type BlockedDateQuery = Record<
  string,
  string | number | boolean | undefined
>;

export const blockedDateApi = {
  getAll: async (
    params?: BlockedDateQuery,
    signal?: AbortSignal,
  ): Promise<unknown> => {
    const response = await api.get("/blocked-dates/", { params, signal });
    return response.data;
  },

  create: async (payload: BlockedDatePayload): Promise<unknown> => {
    const response = await api.post("/blocked-dates/", payload);
    return response.data;
  },

  getById: async (id: number, signal?: AbortSignal): Promise<unknown> => {
    const response = await api.get(`/blocked-dates/${id}/`, { signal });
    return response.data;
  },

  replace: async (
    id: number,
    payload: BlockedDatePayload,
  ): Promise<unknown> => {
    const response = await api.put(`/blocked-dates/${id}/`, payload);
    return response.data;
  },

  update: async (
    id: number,
    payload: Partial<BlockedDatePayload>,
  ): Promise<unknown> => {
    const response = await api.patch(`/blocked-dates/${id}/`, payload);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/blocked-dates/${id}/`);
  },
};
