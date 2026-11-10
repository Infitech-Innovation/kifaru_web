import type {
  Property,
  PropertyMutationPayload,
  PropertyPaginatedResponse,
} from "@/types/property.types";
import type { PropertyBookingsResponse } from "@/types/booking.types";
import type {
  PropertyReview,
  ReviewPayload,
  ReviewsPaginatedResponse,
} from "@/types/review.types";
import { api } from "@/lib/axios";

// ENDPOINTS
const PROPERTY = "/properties";
const REVIEWS = "/reviews";

function appendFormValue(formData: FormData, key: string, value: unknown) {
  if (value === undefined || value === null) return;

  if (value instanceof File) {
    formData.append(key, value);
    return;
  }

  if (Array.isArray(value) || typeof value === "object") {
    formData.append(key, JSON.stringify(value));
    return;
  }

  formData.append(key, String(value));
}

function buildPropertyFormData(property: PropertyMutationPayload) {
  const formData = new FormData();

  Object.entries(property).forEach(([key, value]) => {
    appendFormValue(formData, key, value);
  });

  return formData;
}

// Property API endpoints
export const propertyApi = {
  // Create a new property
  create: async (property: PropertyMutationPayload): Promise<Property> => {
    const formData = buildPropertyFormData(property);
    const response = await api.post<Property>(`${PROPERTY}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  // Update an existing property
  update: async (
    slug: string | number,
    property: PropertyMutationPayload,
  ): Promise<Property> => {
    const formData = buildPropertyFormData(property);
    const response = await api.patch<Property>(
      `${PROPERTY}/${slug}/`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  },

  // Get all properties
  getAll: async (): Promise<PropertyPaginatedResponse<Property>> => {
    const response = await api.get<PropertyPaginatedResponse<Property>>(
      `${PROPERTY}/`,
    );
    return response.data;
  },

  // Get a single property by ID
  getById: async (slug: string | number): Promise<Property> => {
    const response = await api.get<Property>(`${PROPERTY}/${slug}/`);
    return response.data;
  },

  // Delete a property
  delete: async (slug: string | number): Promise<void> => {
    await api.delete(`${PROPERTY}/${slug}/`);
  },

  // Get specificed property booked date
  getBookedDates: async (
    id: number | string,
  ): Promise<PropertyBookingsResponse> => {
    const response = await api.get<PropertyBookingsResponse>(
      `${PROPERTY}/${id}/calendar/`,
    );
    return response.data;
  },
};

export const reviewApi = {
  //get reviews
  getAll: async (): Promise<ReviewsPaginatedResponse<PropertyReview>> => {
    const { data } = await api.get<ReviewsPaginatedResponse<PropertyReview>>(
      `${REVIEWS}/`,
    );
    return data;
  },

  //get specific review
  getById: async (id: number): Promise<PropertyReview> => {
    const { data } = await api.get(`${REVIEWS}/${id}/`);
    return data;
  },

  //create a new review
  create: async (payload: ReviewPayload): Promise<PropertyReview> => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      formData.append(key, value as string | Blob);
    });

    const { data } = await api.post(`${REVIEWS}/`, formData);
    return data;
  },

  //update the review
  update: async (
    id: number,
    payload: Partial<ReviewPayload>,
  ): Promise<PropertyReview> => {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value as string | Blob);
      }
    });

    const { data } = await api.patch(`${REVIEWS}/${id}/`, formData);
    return data;
  },

  //delete a specific review
  delete: async (id: number): Promise<void> => {
    await api.delete(`${REVIEWS}/${id}/`);
  },
};
