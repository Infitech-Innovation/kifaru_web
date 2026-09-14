export interface AmenityItem {
  icon: string;
  title: string;
}

export interface Amenities {
  [category: string]: AmenityItem[];
}
