import type { DocumentRecord } from "@/lib/types";

type Props = {
  documents: DocumentRecord[];
};

export function ChatHeader({ documents }: Props) {
  return (
    <header className="border-b border-white/8 py-6">
      <div className="mx-auto flex max-w-3xl items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
            Document Chat
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Smart Research Assistant
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Chat with your documents using AI
          </p>
        </div>

        {documents.length > 0 && (
          <div className="flex flex-col items-end gap-2 pt-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
              Active Documents ({documents.length})
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {documents.slice(0, 3).map((document) => (
                <div
                  key={document.id}
                  className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white/80"
                  title={document.title}
                >
                  {document.title.slice(0, 20)}
                  {document.title.length > 20 ? "..." : ""}
                </div>
              ))}
              {documents.length > 3 && (
                <div className="text-xs text-white/40">
                  +{documents.length - 3} more
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
