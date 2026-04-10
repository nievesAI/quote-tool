import Link from "next/link";

export default function QuoteNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <h1 className="text-xl font-semibold text-slate-900">Quote not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The link may be invalid, or the record was deleted.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        Back to Home
      </Link>
    </div>
  );
}
