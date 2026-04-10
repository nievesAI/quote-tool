import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteImageGallery } from "@/components/QuoteImageGallery";
import { getQuoteById } from "@/lib/airtable";
import { StatusBadge } from "@/components/StatusBadge";
import { statusLabel } from "@/lib/ui";

type PageProps = {
  params: { id: string };
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const quote = await getQuoteById(params.id);
  if (!quote) return { title: "Quote not found" };
  return {
    title: quote.productName ? `${quote.productName} · Quote` : "Quote details",
  };
}

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="border-b border-slate-100 py-3 last:border-0 sm:grid sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-900 sm:col-span-2 sm:mt-0">
        {value}
      </dd>
    </div>
  );
}

function ProductLinkRow({ url }: { url: string }) {
  if (!url) return null;
  const isWeb = /^https?:\/\//i.test(url.trim());
  return (
    <div className="border-b border-slate-100 py-3 last:border-0 sm:grid sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-slate-500">Product/ References link</dt>
      <dd className="mt-1 break-all text-sm text-slate-900 sm:col-span-2 sm:mt-0">
        {isWeb ? (
          <a
            href={url.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 underline hover:text-blue-800"
          >
            {url.trim()}
          </a>
        ) : (
          url
        )}
      </dd>
    </div>
  );
}

export default async function QuoteViewPage({ params }: PageProps) {
  const quote = await getQuoteById(params.id);
  if (!quote) notFound();

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex text-sm font-semibold text-slate-700 hover:text-slate-900"
        >
          ← Back to Home
        </Link>

        <div className="overflow-hidden rounded-2xl border border-violet-200/60 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-semibold text-slate-900">
                  {quote.productName || "Quote details"}
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                  Client: <span className="font-semibold text-slate-800">{quote.customerName || "—"}</span>
                </p>
              </div>
              <StatusBadge status={quote.status} />
            </div>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Product Images
            </h2>
            <QuoteImageGallery
              imageUrls={quote.imageUrls}
              productName={quote.productName || "Product"}
            />
          </div>

          <div className="border-t border-slate-100 px-6 py-6 sm:px-8">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-2 text-sm font-semibold text-slate-900">Details</div>
                <dl>
                  <Row label="Your name / Company name" value={quote.customerName} />
                  <Row label="Sourcing Status" value={statusLabel(quote.status)} />
                  <Row label="Product Price" value={quote.price} />
                  <Row label="Target Price (EUR)" value={quote.targetPriceEur} />
                  <Row label="MOQ (Supplier End)" value={quote.moq} />
                  <Row label="Lead Time" value={quote.leadTime} />
                  <Row label="Product in Stock" value={quote.productInStock ? "Yes" : "No"} />
                  <ProductLinkRow url={quote.productLink} />
                </dl>
              </div>
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-sm font-semibold text-slate-900">Customer Request</div>
                  <div className="mt-2">
                    <dl>
                      <Row label="Estimated Order Quantity" value={quote.estimatedOrderQty} />
                      <Row
                        label="What's the branding services you're looking for?"
                        value={quote.brandingServices}
                      />
                      <Row
                        label="Would love to hear your thoughts and how we can best support you."
                        value={quote.customerNotes}
                      />
                    </dl>
                  </div>
                </div>
                {quote.internalRemark && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-sm font-semibold text-slate-900">Internal Remark</div>
                    <div className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                      {quote.internalRemark}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <footer className="border-t border-slate-100 bg-slate-50 px-6 py-6 text-center text-sm text-slate-600 sm:px-8">
            Contact us for any questions
          </footer>
        </div>
      </div>
    </div>
  );
}
