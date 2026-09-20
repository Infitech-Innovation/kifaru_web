import type {
  Property,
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

function buildPropertyFormData(property: Property) {
  const formData = new FormData();

  Object.entries(property).forEach(([key, value]) => {
    appendFormValue(formData, key, value);
  });

  return formData;
}

// Property API endpoints
export const propertyApi = {
  // Create a new property
  create: async (property: Property): Promise<Property> => {
    const formData = buildPropertyFormData(property);
    const response = await api.post<Property>(`${PROPERTY}/`, formData);
    return response.data;
  },

  // Update an existing property
  update: async (slug: string, property: Property): Promise<Property> => {
    const formData = buildPropertyFormData(property);
    for (const [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }
    const response = await api.patch<Property>(
      `${PROPERTY}/${slug}/`,
      formData,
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
  getById: async (slug: string): Promise<Property> => {
    const response = await api.get<Property>(`${PROPERTY}/${slug}/`);
    return response.data;
  },

  // Delete a property
  delete: async (slug: string): Promise<void> => {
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
