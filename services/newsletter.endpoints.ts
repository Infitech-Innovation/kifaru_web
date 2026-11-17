import { api } from "@/lib/axios";

export const newsletterApi = {
  subscribe: async (email: string): Promise<unknown> => {
    const response = await api.post("/newsletter/subscribe/", { email });
    return response.data;
  },
};
