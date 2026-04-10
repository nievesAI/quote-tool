export type AirtableAttachment = {
  id?: string;
  url?: string;
  filename?: string;
  thumbnails?: {
    large?: { url?: string; width?: number; height?: number };
    small?: { url?: string };
  };
};

export type QuoteFields = {
  [key: string]: unknown;
};

export type AirtableRecord<T = QuoteFields> = {
  id: string;
  createdTime: string;
  fields: T;
};

export type QuoteDTO = {
  id: string;
  createdTime: string;
  productName: string;
  customerName: string;
  status: string;
  price: string;
  targetPriceEur: string;
  moq: string;
  leadTime: string;
  productLink: string;
  estimatedOrderQty: string;
  brandingServices: string;
  customerNotes: string;
  internalRemark: string;
  productInStock: boolean;
  timestamp: string;
  imageUrls: string[];
};
