"use client";

import { ChangeEvent, FormEvent, useEffect } from "react";
import type { FileKind, IngestTextForm } from "@/lib/types";

type Props = {
  fileKind: FileKind;
  setFileKind: (value: FileKind) => void;
  selectedFile: File | null;
  onOpenFilePicker: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  textForm: IngestTextForm;
  onTextFormChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onSubmitText: (event: FormEvent<HTMLFormElement>) => void;
  isUploading: boolean;
  uploadError: string;
  onClose: () => void;
};

export function AttachmentMenu({
  fileKind,
  setFileKind,
  selectedFile,
  onOpenFilePicker,
  onFileChange,
  textForm,
  onTextFormChange,
  onSubmitText,
  isUploading,
  uploadError,
  onClose,
}: Props) {
  // Handle Escape key to close menu
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Compact Modal */}
      <div className="fixed bottom-28 left-1/2 z-50 w-[min(90vw,360px)] -translate-x-1/2 rounded-xl border border-white/15 bg-[#242424] shadow-2xl overflow-hidden">
        {/* File Upload Section */}
        <button
          type="button"
          onClick={onOpenFilePicker}
          className="w-full border-b border-white/10 px-4 py-3 text-left transition hover:bg-white/5"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">📎</span>
            <div>
              <p className="text-sm font-medium text-white">Add file</p>
              {selectedFile && (
                <p className="text-xs text-white/50 mt-0.5 truncate">{selectedFile.name}</p>
              )}
            </div>
          </div>
        </button>

        {/* File Type Tabs */}
        <div className="flex border-b border-white/10">
          {(["pdf", "txt", "md"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setFileKind(kind)}
              className={`flex-1 px-3 py-2 text-xs font-medium uppercase transition ${
                fileKind === kind
                  ? "text-white bg-white/10 border-b-2 border-white -mb-px"
                  : "text-white/60 hover:text-white/80"
              }`}
            >
              {kind}
            </button>
          ))}
        </div>

        <input
          className="hidden"
          type="file"
          accept={
            fileKind === "pdf" ? ".pdf" : fileKind === "txt" ? ".txt" : ".md"
          }
          onChange={onFileChange}
          id="attachment-file-input"
        />

        {/* Paste Text Section */}
        <form onSubmit={onSubmitText} className="p-3 space-y-2">
          <input
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs text-white outline-none placeholder:text-white/40 focus:border-white/20 focus:bg-white/10"
            name="title"
            placeholder="Title"
            value={textForm.title}
            onChange={onTextFormChange}
          />
          <textarea
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs leading-4 text-white outline-none placeholder:text-white/40 focus:border-white/20 focus:bg-white/10 resize-none"
            name="text"
            placeholder="Paste text..."
            rows={3}
            value={textForm.text}
            onChange={onTextFormChange}
          />
          <button
            type="submit"
            disabled={isUploading || !textForm.text.trim()}
            className="w-full rounded-md bg-white px-3 py-2 text-xs font-semibold text-black transition hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? "Saving..." : "Save"}
          </button>
        </form>

        {uploadError && (
          <div className="border-t border-white/10 px-4 py-2 bg-rose-500/10 text-xs text-rose-300">
            {uploadError}
          </div>
        )}
      </div>
    </>
  );
}
