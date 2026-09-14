import type { PaginatedResponse } from "./common.types";

//property review
export interface PropertyReview {
  id: number;
  property: number;
  property_name: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  avatar: string;
  country: string;
  created_at: string;
}



export interface ReviewPayload {
  property: number;
  reviewer_name: string;
  rating: number;
  comment: string;
  avatar: string | File;
  country: string;
}

export type ReviewsPaginatedResponse<T> = PaginatedResponse<T>;
