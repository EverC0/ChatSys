export type SourceChunk = {
  document_title: string;
  chunk_index: number;
  content: string;
  score: number;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: SourceChunk[];
};

export type ChatResponse = {
  answer?: string;
  sources?: SourceChunk[];
};

export type DocumentRecord = {
  id: string;
  title: string;
  source: string | null;
  created_at: string;
};

export type IngestTextForm = {
  title: string;
  source: string;
  text: string;
};

export type UploadMode = "file" | "manual";
export type FileKind = "pdf" | "txt" | "md";

export const emptyTextForm: IngestTextForm = {
  title: "",
  source: "manual",
  text: "",
};
