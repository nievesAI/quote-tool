import { F } from "./fields";
import type { AirtableAttachment, AirtableRecord, QuoteDTO, QuoteFields } from "./types";

function getToken(): string {
  const t = process.env.AIRTABLE_TOKEN;
  if (!t) throw new Error("Missing AIRTABLE_TOKEN");
  return t;
}

function getBaseId(): string {
  const b = process.env.AIRTABLE_BASE_ID;
  if (!b) throw new Error("Missing AIRTABLE_BASE_ID");
  return b;
}

function getTableId(): string {
  const t = process.env.AIRTABLE_TABLE_ID;
  if (!t) throw new Error("Missing AIRTABLE_TABLE_ID");
  return t;
}

function asString(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "object" && v !== null && "name" in v) {
    const n = (v as { name?: unknown }).name;
    return typeof n === "string" ? n : "";
  }
  return "";
}

function asBoolean(v: unknown): boolean {
  return v === true;
}

function extractImageUrls(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const urls: string[] = [];
  for (const item of raw) {
    const att = item as AirtableAttachment;
    const u = att.thumbnails?.large?.url ?? att.url;
    if (typeof u === "string" && u.length > 0) urls.push(u);
  }
  return urls;
}

function pickImages(referencePhotosRaw: unknown, customerImagesRaw: unknown): string[] {
  const ref = extractImageUrls(referencePhotosRaw);
  if (ref.length > 0) return ref;
  return extractImageUrls(customerImagesRaw);
}

export function recordToQuote(rec: AirtableRecord<QuoteFields>): QuoteDTO {
  const f = rec.fields;
  return {
    id: rec.id,
    createdTime: rec.createdTime,
    productName: asString(f[F.productName]),
    customerName: asString(f[F.customerName]),
    status: asString(f[F.status]),
    price: asString(f[F.price]),
    targetPriceEur: asString(f[F.targetPriceEur]),
    moq: asString(f[F.moq]),
    leadTime: asString(f[F.leadTime]),
    productLink: asString(f[F.productLink]),
    estimatedOrderQty: asString(f[F.estimatedOrderQty]),
    brandingServices: asString(f[F.brandingServices]),
    customerNotes: asString(f[F.customerNotes]),
    internalRemark: asString(f[F.internalRemark]),
    productInStock: asBoolean(f[F.productInStock]),
    timestamp: asString(f[F.timestamp]),
    imageUrls: pickImages(f[F.referencePhotos], f[F.customerImages]),
  };
}

async function airtableFetch(path: string): Promise<Response> {
  const token = getToken();
  return fetch(path, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}

export async function listAllQuotes(): Promise<QuoteDTO[]> {
  const base = getBaseId();
  const table = getTableId();
  const out: QuoteDTO[] = [];
  let offset: string | undefined;

  do {
    const qs = new URLSearchParams({
      returnFieldsByFieldId: "true",
      pageSize: "100",
    });
    if (offset) qs.set("offset", offset);

    const url = `https://api.airtable.com/v0/${base}/${table}?${qs.toString()}`;
    const res = await airtableFetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Airtable list failed: ${res.status} ${text}`);
    }
    const data = (await res.json()) as {
      records?: AirtableRecord<QuoteFields>[];
      offset?: string;
    };
    const records = data.records ?? [];
    for (const r of records) out.push(recordToQuote(r));
    offset = data.offset;
  } while (offset);

  return out;
}

export async function getRecords(): Promise<QuoteDTO[]> {
  let records = await listAllQuotes();
  records = records.filter(r => r.productName && r.productName.trim() !== '')
  return records;
}

export async function getQuoteById(recordId: string): Promise<QuoteDTO | null> {
  const base = getBaseId();
  const table = getTableId();
  const url = `https://api.airtable.com/v0/${base}/${table}/${encodeURIComponent(
    recordId
  )}?returnFieldsByFieldId=true`;
  const res = await airtableFetch(url);
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Airtable get failed: ${res.status} ${text}`);
  }
  const rec = (await res.json()) as AirtableRecord<QuoteFields>;
  return recordToQuote(rec);
}
