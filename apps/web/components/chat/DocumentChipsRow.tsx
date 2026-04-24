import { formatShortDate } from "@/lib/format";
import type { DocumentRecord } from "@/lib/types";

type Props = {
  documents: DocumentRecord[];
  onToggleAttachment: () => void;
};

export function DocumentChipsRow({ documents, onToggleAttachment }: Props) {
  if (documents.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4">
      {documents.slice(0, 5).map((document) => (
        <div
          key={document.id}
          className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          <span className="truncate max-w-xs">{document.title}</span>
          <span className="text-white/40 text-[10px]">
            {formatShortDate(document.created_at)}
          </span>
        </div>
      ))}
      {documents.length > 5 && (
        <div className="shrink-0 inline-flex items-center rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs text-white/60">
          +{documents.length - 5}
        </div>
      )}
    </div>
  );
}
