"use client";

import { ChangeEvent, FormEvent, useMemo, useRef } from "react";
import { AttachmentMenu } from "@/components/chat/AttachmentMenu";
import { DocumentChipsRow } from "@/components/chat/DocumentChipsRow";
import type {
  DocumentRecord,
  FileKind,
  IngestTextForm,
} from "@/lib/types";

type Props = {
  documents: DocumentRecord[];
  showAttachmentMenu: boolean;
  onToggleAttachmentMenu: () => void;
  fileKind: FileKind;
  setFileKind: (value: FileKind) => void;
  selectedFile: File | null;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  textForm: IngestTextForm;
  onTextFormChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onUploadSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isUploading: boolean;
  uploadError: string;
  input: string;
  setInput: (value: string) => void;
  onChatSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isSending: boolean;
  sendError: string;
};

export function ChatComposer({
  documents,
  showAttachmentMenu,
  onToggleAttachmentMenu,
  fileKind,
  setFileKind,
  selectedFile,
  onFileChange,
  textForm,
  onTextFormChange,
  onUploadSubmit,
  isUploading,
  uploadError,
  input,
  setInput,
  onChatSubmit,
  isSending,
  sendError,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canSend = useMemo(
    () => input.trim().length > 0 && !isSending,
    [input, isSending],
  );

  function handleOpenFilePicker() {
    fileInputRef.current?.click();
  }

  return (
    <>
      {showAttachmentMenu && (
        <AttachmentMenu
          fileKind={fileKind}
          setFileKind={setFileKind}
          selectedFile={selectedFile}
          onOpenFilePicker={handleOpenFilePicker}
          onFileChange={onFileChange}
          textForm={textForm}
          onTextFormChange={onTextFormChange}
          onSubmitText={onUploadSubmit}
          isUploading={isUploading}
          uploadError={uploadError}
          onClose={onToggleAttachmentMenu}
        />
      )}

      <div className="sticky bottom-0 pt-4">
        <div className="mx-auto w-full max-w-3xl space-y-3">
          {/* Documents Row */}
          {documents.length > 0 && (
            <DocumentChipsRow
              documents={documents}
              onToggleAttachment={onToggleAttachmentMenu}
            />
          )}

          {/* Main Input Area */}
          <div className="rounded-2xl border border-white/10 bg-[#1a1a1a]/80 px-4 py-3 shadow-lg backdrop-blur">
            <input
              ref={fileInputRef}
              className="hidden"
              type="file"
              accept={
                fileKind === "pdf" ? ".pdf" : fileKind === "txt" ? ".txt" : ".md"
              }
              onChange={onFileChange}
            />

            <form onSubmit={onChatSubmit} className="space-y-3">
              {/* Text Input */}
              <div className="flex items-end gap-3">
                <textarea
                  className="min-h-12 max-h-32 flex-1 resize-none bg-transparent text-base leading-6 text-white outline-none placeholder:text-white/40"
                  placeholder="Ask me anything about your documents..."
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.metaKey) {
                      onChatSubmit(e as unknown as FormEvent<HTMLFormElement>);
                    }
                  }}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onToggleAttachmentMenu}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/70 transition hover:border-white/40 hover:text-white hover:bg-white/10"
                    aria-label="Add documents"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  </button>
                  <button
                    type="submit"
                    disabled={!canSend}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-base font-bold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-30"
                    title="Send (Cmd+Enter)"
                  >
                    ↑
                  </button>
                </div>
              </div>
            </form>

            {/* Error Message */}
            {sendError && (
              <div className="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {sendError}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
