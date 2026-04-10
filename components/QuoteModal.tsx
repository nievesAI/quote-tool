"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { QuoteDTO } from "@/lib/types";
import { formatDate, statusLabel } from "@/lib/ui";
import { ExternalLinkIcon, XIcon } from "./icons";
import { StatusBadge } from "./StatusBadge";

type Props = {
  quote: QuoteDTO;
  open: boolean;
  onClose: () => void;
  onCopyShareLink: (id: string) => Promise<boolean>;
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-3 gap-3 border-b border-slate-100 py-3 last:border-0">
      <div className="text-sm font-medium text-slate-500">{label}</div>
      <div className="col-span-2 whitespace-pre-wrap text-sm text-slate-900">{value || "—"}</div>
    </div>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  if (!body) return null;
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <div className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{body}</div>
    </section>
  );
}

function Lightbox({
  imageUrls,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  imageUrls: string[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const src = imageUrls[index];
  if (!src) return null;

  const canNavigate = imageUrls.length > 1;

  return createPortal(
    <div className="fixed inset-0 z-[9999]" role="dialog" aria-modal="true" aria-label="Image lightbox">
      <div className="absolute inset-0 bg-black/80" onClick={onClose} />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <Image
            src={src}
            alt="Image"
            width={2000}
            height={2000}
            className="max-h-[90vh] max-w-[90vw] rounded-xl object-contain"
            priority
          />

          <button
            type="button"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow hover:bg-white"
            onClick={onClose}
            aria-label="Close"
          >
            <XIcon className="h-5 w-5" />
          </button>

          {canNavigate ? (
            <>
              <button
                type="button"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow hover:bg-white"
                onClick={onPrev}
                aria-label="Previous image"
              >
                <span className="text-xl font-bold">←</span>
              </button>
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow hover:bg-white"
                onClick={onNext}
                aria-label="Next image"
              >
                <span className="text-xl font-bold">→</span>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function QuoteModal({ quote, open, onClose, onCopyShareLink }: Props) {
  const [active, setActive] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const images = quote.imageUrls;
  const activeSrc = images[active] ?? images[0];

  const productLink = quote.productLink?.trim() ?? "";
  const isWebLink = useMemo(() => /^https?:\/\//i.test(productLink), [productLink]);

  const close = useCallback(() => {
    setLightboxIndex(null);
    setCopied(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIndex !== null) setLightboxIndex(null);
        else close();
        return;
      }
      if (lightboxIndex === null) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setLightboxIndex((cur) => {
          if (cur === null) return cur;
          const n = images.length;
          return n ? (cur - 1 + n) % n : cur;
        });
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setLightboxIndex((cur) => {
          if (cur === null) return cur;
          const n = images.length;
          return n ? (cur + 1) % n : cur;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lightboxIndex, close, images.length]);

  useEffect(() => {
    if (open) setActive(0);
  }, [open, quote.id]);

  const onCopy = useCallback(async () => {
    const ok = await onCopyShareLink(quote.id);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2000);
  }, [onCopyShareLink, quote.id]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={close} />
      <div className="absolute inset-0 overflow-y-auto p-4 sm:p-6">
        <div
          className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-label="Quote details"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-xl font-semibold text-slate-900">
                  {quote.productName || "Quote details"}
                </h2>
                <StatusBadge status={quote.status} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Created {formatDate(quote.createdTime)} · {statusLabel(quote.status)}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="Close"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-6 px-6 py-6 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="relative h-[340px] w-full overflow-hidden rounded-2xl bg-slate-100">
                {activeSrc ? (
                  <button
                    type="button"
                    className="relative h-full w-full cursor-zoom-in"
                    onClick={() => setLightboxIndex(active)}
                    aria-label="Open image"
                  >
                    <Image
                      src={activeSrc}
                      alt={quote.productName || "Product image"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  </button>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
                    No images
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() => setLightboxIndex(i)}
                      className={[
                        "relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border cursor-zoom-in",
                        i === active ? "border-violet-500 ring-2 ring-violet-200" : "border-slate-200",
                      ].join(" ")}
                      aria-label={`Thumbnail ${i + 1}`}
                    >
                      <Image src={src} alt={`Thumbnail ${i + 1}`} fill className="object-cover" sizes="80px" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-2 text-sm font-semibold text-slate-900">Details</div>
                <Field label="Your name / Company name" value={quote.customerName} />
                <Field label="Sourcing Status" value={statusLabel(quote.status)} />
                <Field label="Product Price" value={quote.price} />
                <Field label="Target Price (EUR)" value={quote.targetPriceEur} />
                <Field label="MOQ (Supplier End)" value={quote.moq} />
                <Field label="Lead Time" value={quote.leadTime} />
                <Field label="Product in Stock" value={quote.productInStock ? "Yes" : "No"} />
                <div className="grid grid-cols-3 gap-3 border-b border-slate-100 py-3 last:border-0">
                  <div className="text-sm font-medium text-slate-500">Product/ References link</div>
                  <div className="col-span-2 break-all text-sm">
                    {productLink ? (
                      isWebLink ? (
                        <a
                          href={productLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:text-violet-800"
                        >
                          {productLink}
                          <ExternalLinkIcon className="h-4 w-4" />
                        </a>
                      ) : (
                        <span className="text-slate-900">{productLink}</span>
                      )
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-900">Customer Request</h3>
                <div className="mt-2">
                  <Field label="Estimated Order Quantity" value={quote.estimatedOrderQty} />
                  <Field
                    label="What's the branding services you're looking for?"
                    value={quote.brandingServices}
                  />
                  <Field
                    label="Would love to hear your thoughts and how we can best support you."
                    value={quote.customerNotes}
                  />
                </div>
              </div>

              <Section title="Internal Remark" body={quote.internalRemark} />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              {copied ? "Copied!" : "Copy Share Link"}
            </button>
            <button
              type="button"
              onClick={close}
              className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {lightboxIndex !== null && images.length > 0 ? (
        <Lightbox
          imageUrls={images}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={() =>
            setLightboxIndex((cur) => {
              if (cur === null) return cur;
              const n = images.length;
              return n ? (cur - 1 + n) % n : cur;
            })
          }
          onNext={() =>
            setLightboxIndex((cur) => {
              if (cur === null) return cur;
              const n = images.length;
              return n ? (cur + 1) % n : cur;
            })
          }
        />
      ) : null}
    </div>
  );
}

