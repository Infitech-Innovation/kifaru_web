import type {
  Contact,
  Feature,
  PricingOption,
  Property,
  PropertyMutationPayload,
  PropertyPaginatedResponse,
} from "@/types/property.types";
import type { PropertyBookingsResponse } from "@/types/booking.types";
import type { PaginatedResponse } from "@/types/common.types";
import type {
  PropertyReview,
  ReviewPayload,
  ReviewsPaginatedResponse,
} from "@/types/review.types";
import { api } from "@/lib/axios";

// ENDPOINTS
const PROPERTY = "/properties";
const REVIEWS = "/reviews";

function propertyPath(slug: string | number): string {
  return `${PROPERTY}/${encodeURIComponent(String(slug))}`;
}

function propertyResourcePath(
  slug: string | number,
  resource: "contacts" | "features" | "pricing",
  id?: number,
): string {
  const suffix = id === undefined ? "" : `${id}/`;
  return `${propertyPath(slug)}/${resource}/${suffix}`;
}

function appendDefinedValue(
  formData: FormData,
  key: string,
  value: string | number | null | undefined,
) {
  if (value !== undefined && value !== null) {
    formData.append(key, String(value));
  }
}

export function buildPropertyFormData(property: PropertyMutationPayload): FormData {
  const formData = new FormData();

  appendDefinedValue(formData, "name", property.name);
  if (property.slug) formData.append("slug", property.slug);
  appendDefinedValue(formData, "location", property.location);
  appendDefinedValue(formData, "tagline", property.tagline);
  appendDefinedValue(formData, "location_description", property.location_description);
  appendDefinedValue(formData, "country", property.country);
  appendDefinedValue(formData, "property_category", property.property_category);
  appendDefinedValue(formData, "price", property.price);
  appendDefinedValue(formData, "description", property.description);
  appendDefinedValue(formData, "bedrooms", property.bedrooms);
  appendDefinedValue(formData, "bathrooms", property.bathrooms);

  if (property.square_meters !== undefined) {
    appendDefinedValue(formData, "square_meters", property.square_meters ?? 0);
  }
  if (property.terrace_size !== undefined && property.terrace_size !== null) {
    appendDefinedValue(formData, "terrace_size", property.terrace_size);
  }
  if (property.max_guests !== undefined) {
    appendDefinedValue(formData, "max_guests", property.max_guests ?? 1);
  }
  appendDefinedValue(formData, "min_nights", property.min_nights);
  appendDefinedValue(formData, "check_in_time", property.check_in_time);
  appendDefinedValue(formData, "check_out_time", property.check_out_time);
  appendDefinedValue(formData, "prepayment_percentage", property.prepayment_percentage);
  appendDefinedValue(formData, "cancellation_days", property.cancellation_days);
  appendDefinedValue(formData, "wifi_password", property.wifi_password);

  if (property.background_image instanceof File) {
    formData.append("background_image", property.background_image);
  }

  if (property.amenities !== undefined) {
    formData.append("amenities", JSON.stringify(property.amenities ?? {}));
  }

  if (property.property_images !== undefined) {
    const newImages = property.property_images.filter(
      (image) => image.image instanceof File,
    );
    const imagesMeta = newImages.map((image) => ({
      category: image.category,
      order: image.order,
    }));

    formData.append("property_images", JSON.stringify(imagesMeta));
    newImages.forEach((image) => {
      if (image.image instanceof File) {
        formData.append("images", image.image);
      }
    });
  }

  if (property.highlights !== undefined) {
    const highlights = property.highlights;
    const highlightsMeta = highlights.map((highlight) => ({
      title: highlight.title,
      image: typeof highlight.image === "string" ? highlight.image : null,
    }));

    formData.append("highlights", JSON.stringify(highlightsMeta));
    highlights.forEach((highlight) => {
      if (highlight.image instanceof File) {
        formData.append("highlights_images", highlight.image);
      }
    });
  }

  if (property.pricing_options !== undefined) {
    const cleanedPricing = property.pricing_options.map((pricing) => ({
      ...pricing,
      price_per_night:
        pricing.price_per_night === "" ? null : pricing.price_per_night,
      weekly_price: pricing.weekly_price === "" ? null : pricing.weekly_price,
    }));

    formData.append("pricing_options", JSON.stringify(cleanedPricing));
  }

  if (property.features !== undefined) {
    formData.append("features", JSON.stringify(property.features ?? []));
  }
  if (property.contacts !== undefined) {
    formData.append("contacts", JSON.stringify(property.contacts ?? []));
  }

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
      `${propertyPath(slug)}/`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  },

  replace: async (
    slug: string | number,
    property: Omit<Property, "id">,
  ): Promise<Property> => {
    const formData = buildPropertyFormData(property);
    const response = await api.put<Property>(
      `${propertyPath(slug)}/`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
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

  // Get a single property by slug or ID
  getById: async (slug: string | number): Promise<Property> => {
    const response = await api.get<Property>(`${propertyPath(slug)}/`);
    return response.data;
  },

  // Delete a property
  delete: async (slug: string | number): Promise<void> => {
    await api.delete(`${propertyPath(slug)}/`);
  },

  deleteContact: async (
    propertySlug: string | number,
    contactId: number,
  ): Promise<void> => {
    await api.delete(propertyResourcePath(propertySlug, "contacts", contactId));
  },

  getContacts: async (
    propertySlug: string | number,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<Contact>> => {
    const response = await api.get<PaginatedResponse<Contact>>(
      propertyResourcePath(propertySlug, "contacts"),
      { signal },
    );
    return response.data;
  },

  createContact: async (
    propertySlug: string | number,
    payload: Omit<Contact, "id">,
  ): Promise<Contact> => {
    const response = await api.post<Contact>(
      propertyResourcePath(propertySlug, "contacts"),
      payload,
    );
    return response.data;
  },

  getContact: async (
    propertySlug: string | number,
    contactId: number,
  ): Promise<Contact> => {
    const response = await api.get<Contact>(
      propertyResourcePath(propertySlug, "contacts", contactId),
    );
    return response.data;
  },

  replaceContact: async (
    propertySlug: string | number,
    contactId: number,
    payload: Omit<Contact, "id">,
  ): Promise<Contact> => {
    const response = await api.put<Contact>(
      propertyResourcePath(propertySlug, "contacts", contactId),
      payload,
    );
    return response.data;
  },

  updateContact: async (
    propertySlug: string | number,
    contactId: number,
    payload: Partial<Omit<Contact, "id">>,
  ): Promise<Contact> => {
    const response = await api.patch<Contact>(
      propertyResourcePath(propertySlug, "contacts", contactId),
      payload,
    );
    return response.data;
  },

  getFeatures: async (
    propertySlug: string | number,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<Feature>> => {
    const response = await api.get<PaginatedResponse<Feature>>(
      propertyResourcePath(propertySlug, "features"),
      { signal },
    );
    return response.data;
  },

  createFeature: async (
    propertySlug: string | number,
    payload: Omit<Feature, "id">,
  ): Promise<Feature> => {
    const response = await api.post<Feature>(
      propertyResourcePath(propertySlug, "features"),
      payload,
    );
    return response.data;
  },

  getFeature: async (
    propertySlug: string | number,
    featureId: number,
  ): Promise<Feature> => {
    const response = await api.get<Feature>(
      propertyResourcePath(propertySlug, "features", featureId),
    );
    return response.data;
  },

  replaceFeature: async (
    propertySlug: string | number,
    featureId: number,
    payload: Omit<Feature, "id">,
  ): Promise<Feature> => {
    const response = await api.put<Feature>(
      propertyResourcePath(propertySlug, "features", featureId),
      payload,
    );
    return response.data;
  },

  updateFeature: async (
    propertySlug: string | number,
    featureId: number,
    payload: Partial<Omit<Feature, "id">>,
  ): Promise<Feature> => {
    const response = await api.patch<Feature>(
      propertyResourcePath(propertySlug, "features", featureId),
      payload,
    );
    return response.data;
  },

  deleteFeature: async (
    propertySlug: string | number,
    featureId: number,
  ): Promise<void> => {
    await api.delete(propertyResourcePath(propertySlug, "features", featureId));
  },

  getPricing: async (
    propertySlug: string | number,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<PricingOption>> => {
    const response = await api.get<PaginatedResponse<PricingOption>>(
      propertyResourcePath(propertySlug, "pricing"),
      { signal },
    );
    return response.data;
  },

  createPricing: async (
    propertySlug: string | number,
    payload: Omit<PricingOption, "id">,
  ): Promise<PricingOption> => {
    const response = await api.post<PricingOption>(
      propertyResourcePath(propertySlug, "pricing"),
      payload,
    );
    return response.data;
  },

  getPricingOption: async (
    propertySlug: string | number,
    pricingId: number,
  ): Promise<PricingOption> => {
    const response = await api.get<PricingOption>(
      propertyResourcePath(propertySlug, "pricing", pricingId),
    );
    return response.data;
  },

  replacePricing: async (
    propertySlug: string | number,
    pricingId: number,
    payload: Omit<PricingOption, "id">,
  ): Promise<PricingOption> => {
    const response = await api.put<PricingOption>(
      propertyResourcePath(propertySlug, "pricing", pricingId),
      payload,
    );
    return response.data;
  },

  updatePricing: async (
    propertySlug: string | number,
    pricingId: number,
    payload: Partial<Omit<PricingOption, "id">>,
  ): Promise<PricingOption> => {
    const response = await api.patch<PricingOption>(
      propertyResourcePath(propertySlug, "pricing", pricingId),
      payload,
    );
    return response.data;
  },

  deletePricing: async (
    propertySlug: string | number,
    pricingId: number,
  ): Promise<void> => {
    await api.delete(propertyResourcePath(propertySlug, "pricing", pricingId));
  },

  // Get specificed property booked date
  getBookedDates: async (
    id: number | string,
  ): Promise<PropertyBookingsResponse> => {
    const response = await api.get<PropertyBookingsResponse>(
      `${propertyPath(id)}/calendar/`,
    );
    return response.data;
  },

  getAvailability: async (
    propertyId: string | number,
    signal?: AbortSignal,
  ): Promise<unknown> => {
    const response = await api.get<unknown>(
      `${propertyPath(propertyId)}/availability/`,
      { signal },
    );
    return response.data;
  },

  createAvailability: async (
    propertySlug: string | number,
    payload: Record<string, unknown>,
  ): Promise<unknown> => {
    const response = await api.post(
      `${propertyPath(propertySlug)}/availability/`,
      payload,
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

  replace: async (
    id: number,
    payload: ReviewPayload,
  ): Promise<PropertyReview> => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      formData.append(key, value as string | Blob);
    });

    const { data } = await api.put<PropertyReview>(
      `${REVIEWS}/${id}/`,
      formData,
    );
    return data;
  },

  //delete a specific review
  delete: async (id: number): Promise<void> => {
    await api.delete(`${REVIEWS}/${id}/`);
  },
};
