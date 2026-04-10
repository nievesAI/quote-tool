"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { QuoteDTO } from "@/lib/types";
import { normalizeStatus, statusLabel } from "@/lib/ui";
import { FiltersBar } from "@/components/FiltersBar";
import { Header } from "@/components/Header";
import { QuoteCard } from "./QuoteCard";
import { QuoteModal } from "./QuoteModal";
import { StatusPills } from "./StatusPills";

const AIRTABLE_EDIT_URL = "https://airtable.com/app9WXQjhmG2BvQOO";
const REFRESH_MS = 30_000;
const BASE_ID = "app9WXQjhmG2BvQOO";
const TABLE_ID = "tblTv857o5WTr4lvB";

const STATUS_ORDER = [
  "Order confirmed",
  "Unable to source",
  "Waiting client reply",
  "Client interested ⭐",
  "Sample stage",
  "Quoted",
] as const;

export function QuotesAdmin() {
  const [quotes, setQuotes] = useState<QuoteDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("");
  const [client, setClient] = useState<string>("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/quotes", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        const msg = typeof data?.error === "string" ? data.error : "Failed to load";
        throw new Error(msg);
      }
      setQuotes(data as QuoteDTO[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  const onCopyShareLink = useCallback(async (id: string) => {
    const path = `/view/${id}`;
    const absolute =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    try {
      await navigator.clipboard.writeText(absolute);
      return true;
    } catch {
      return false;
    }
  }, []);

  const statusOptions = useMemo(() => {
    const set = new Set<string>();
    for (const q of quotes) {
      const s = statusLabel(q.status);
      if (s) set.add(s);
    }
    const inOrder = STATUS_ORDER.filter((s) => set.has(s));
    const rest = Array.from(set)
      .filter((s) => !inOrder.includes(s as (typeof STATUS_ORDER)[number]))
      .sort((a, b) => a.localeCompare(b));
    return [...inOrder, ...rest];
  }, [quotes]);

  const clientOptions = useMemo(() => {
    const set = new Set<string>();
    for (const q of quotes) {
      const c = (q.customerName || "").trim();
      if (c) set.add(c);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [quotes]);

  const countsByNormalized = useMemo(() => {
    const m: Record<string, number> = {};
    for (const q of quotes) {
      const k = normalizeStatus(q.status);
      m[k] = (m[k] ?? 0) + 1;
    }
    return m;
  }, [quotes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const statusKey = status ? normalizeStatus(status) : "";
    const clientKey = client.trim().toLowerCase();

    return quotes.filter((r) => {
      if (q) {
        const pn = (r.productName || "").toLowerCase();
        const cn = (r.customerName || "").toLowerCase();
        if (!pn.includes(q) && !cn.includes(q)) return false;
      }
      if (statusKey) {
        if (normalizeStatus(r.status) !== statusKey) return false;
      }
      if (clientKey) {
        if ((r.customerName || "").trim().toLowerCase() !== clientKey) return false;
      }
      return true;
    });
  }, [quotes, query, status, client]);

  const openQuote = useMemo(
    () => (openId ? filtered.find((q) => q.id === openId) ?? quotes.find((q) => q.id === openId) : null),
    [openId, filtered, quotes]
  );

  const airtableRecordUrl = useCallback((recordId: string) => {
    return `https://airtable.com/${BASE_ID}/${TABLE_ID}/${recordId}`;
  }, []);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title="Sourcing from China" subtitle="Bigbuy & HyperSKU" airtableUrl={AIRTABLE_EDIT_URL} />

      <FiltersBar
        query={query}
        onQueryChange={setQuery}
        statusValue={status}
        onStatusChange={setStatus}
        clientValue={client}
        onClientChange={setClient}
        statusOptions={statusOptions}
        clientOptions={clientOptions}
      />

      <StatusPills
        allStatuses={statusOptions}
        countsByNormalized={countsByNormalized}
        total={quotes.length}
        activeStatus={status}
        onPick={setStatus}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-slate-700">
            Showing <span className="font-semibold">{filtered.length}</span> of{" "}
            <span className="font-semibold">{quotes.length}</span>
          </div>
          <div className="text-xs text-slate-500">
            Auto refresh every 30 seconds
          </div>
        </div>

      {loading && quotes.length === 0 && (
        <p className="text-center text-slate-600">Loading...</p>
      )}
      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <p className="rounded-2xl border border-violet-200/60 bg-white px-6 py-10 text-center text-slate-600 shadow-sm">
          No records found
        </p>
      )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((q) => (
            <QuoteCard
              key={q.id}
              quote={q}
              airtableRecordUrl={airtableRecordUrl(q.id)}
              onOpen={(qq) => setOpenId(qq.id)}
            />
          ))}
        </div>
      </div>

      {openQuote && (
        <QuoteModal
          quote={openQuote}
          open={true}
          onClose={() => setOpenId(null)}
          onCopyShareLink={onCopyShareLink}
        />
      )}
    </div>
  );
}
