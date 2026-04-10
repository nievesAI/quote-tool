"use client";

import Image from "next/image";
import type { QuoteDTO } from "@/lib/types";
import { ImagePlaceholderIcon } from "./icons";
import { StatusBadge } from "./StatusBadge";

type Props = {
  quote: QuoteDTO;
  onOpen: (quote: QuoteDTO) => void;
};

export function QuoteCard({ quote, onOpen }: Props) {
  const cover = quote.imageUrls[0];
  const showPlaceholder = !cover;

  return (
    <button
      type="button"
      onClick={() => onOpen(quote)}
      className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-violet-200/60 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-violet-300"
    >
      <div className="relative h-[200px] w-full bg-[#F8F8F8] p-2">
        {showPlaceholder ? (
          <div className="flex h-full items-center justify-center text-slate-400">
            <ImagePlaceholderIcon className="h-10 w-10" />
          </div>
        ) : (
          <Image
            src={cover}
            alt={quote.productName || "Product image"}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-700">
              {quote.customerName || "—"}
            </div>
          </div>
          <StatusBadge status={quote.status} />
        </div>

        <div
          className="text-base font-semibold leading-snug text-slate-900"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {quote.productName || "(Untitled product)"}
        </div>

        <div
          className="text-lg font-extrabold tracking-tight text-orange-600"
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          title={quote.price || ""}
        >
          {quote.price || "—"}
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
          <div className="truncate">
            <span className="text-slate-500">MOQ:</span>{" "}
            <span className="font-semibold text-slate-800">{quote.moq || "—"}</span>
          </div>
          <div className="truncate text-right">
            <span className="text-slate-500">Lead Time:</span>{" "}
            <span className="font-semibold text-slate-800">{quote.leadTime || "—"}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
