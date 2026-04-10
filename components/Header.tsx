type Props = {
  title: string;
  subtitle: string;
  airtableUrl: string;
  showAirtableButton?: boolean;
};

export function Header({ title, subtitle, airtableUrl, showAirtableButton = true }: Props) {
  return (
    <header className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          </div>
          {showAirtableButton ? (
            <a
              href={airtableUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
            >
              Edit in Airtable
            </a>
          ) : null}
        </div>
      </div>
      <div className="h-px w-full bg-slate-200/70" />
    </header>
  );
}

