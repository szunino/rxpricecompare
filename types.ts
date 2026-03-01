
export interface PriceResult {
  provider: string;
  price: number | null;
  shipping: number | null;
  total: number | null;
  currency: string;
  details: string;
  url?: string;
  available: boolean;
}

export interface SearchResponse {
  medication: string;
  description: string;
  results: PriceResult[];
}

export interface MedicationOptions {
  officialName: string;
  description: string;
  forms: string[];
  dosages: string[];
  quantities: number[];
}

export interface MedicationSelection {
  name: string;
  form: string;
  dosage: string;
  quantity: number;
  userLocation?: {
    latitude: number;
    longitude: number;
  };
}

export enum SortOption {
  PRICE_ASC = 'Price: Low to High',
  PRICE_DESC = 'Price: High to Low',
  PROVIDER_ASC = 'Provider: A-Z',
}
