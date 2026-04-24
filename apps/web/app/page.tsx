"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatMessagesArea } from "@/components/chat/ChatMessagesArea";
import { API_BASE_URL } from "@/lib/api";
import type {
  ChatMessage,
  ChatResponse,
  DocumentRecord,
  FileKind,
  IngestTextForm,
} from "@/lib/types";
import { emptyTextForm } from "@/lib/types";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [documentsError, setDocumentsError] = useState("");
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [fileKind, setFileKind] = useState<FileKind>("pdf");
  const [textForm, setTextForm] = useState<IngestTextForm>(emptyTextForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    void loadDocuments();
  }, []);

  async function loadDocuments() {
    try {
      setDocumentsError("");
      const response = await fetch(`${API_BASE_URL}/documents`);
      if (!response.ok) {
        throw new Error("Unable to load documents.");
      }

      const payload = (await response.json()) as DocumentRecord[];
      setDocuments(Array.isArray(payload) ? payload : []);
    } catch {
      setDocumentsError("Documents could not be loaded.");
    }
  }

  async function handleChatSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = input.trim();
    if (!trimmed || isSending) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        role: "user",
        content: trimmed,
      },
    ]);
    setInput("");
    setSendError("");
    setIsSending(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: trimmed }),
      });

      if (!response.ok) {
        throw new Error("Chat request failed.");
      }

      const payload = (await response.json()) as ChatResponse;
      if (typeof payload.answer !== "string") {
        throw new Error("Malformed response.");
      }

      const answer = payload.answer;

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: answer,
        },
      ]);
    } catch {
      setSendError("Unable to reach the backend right now.");
    } finally {
      setIsSending(false);
    }
  }

  function handleTextFormChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    setTextForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function uploadSelectedFile(file: File) {
    setUploadError("");
    setIsUploading(true);

    try {
      const actualExt = file.name.split(".").pop()?.toLowerCase();
      if (actualExt !== fileKind) {
        throw new Error(`Pick a .${fileKind} file to match the selected type.`);
      }

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_BASE_URL}/ingest/file`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { detail?: string }
          | null;
        throw new Error(payload?.detail || "Upload failed.");
      }

      setSelectedFile(file);
      await loadDocuments();
      setShowAttachmentMenu(false);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    setUploadError("");

    if (nextFile) {
      const ext = nextFile.name.split(".").pop()?.toLowerCase();
      if (ext === "pdf" || ext === "txt" || ext === "md") {
        setFileKind(ext);
      }
      void uploadSelectedFile(nextFile);
    }
  }

  async function handleUploadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUploadError("");
    setIsUploading(true);

    try {
      if (!textForm.title.trim() || !textForm.text.trim()) {
        throw new Error("Add a title and some text before saving.");
      }

      const response = await fetch(`${API_BASE_URL}/ingest/text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: textForm.title.trim(),
          source: textForm.source.trim() || "manual",
          text: textForm.text,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { detail?: string }
          | null;
        throw new Error(payload?.detail || "Manual text upload failed.");
      }

      setTextForm(emptyTextForm);

      await loadDocuments();
      setShowAttachmentMenu(false);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="min-h-screen w-full">
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-6 pt-8 sm:px-6 lg:px-8">
        <ChatHeader documents={documents} />

        <ChatMessagesArea
          messages={messages}
          isSending={isSending}
          documentsError={documentsError}
        />

        <ChatComposer
          documents={documents}
          showAttachmentMenu={showAttachmentMenu}
          onToggleAttachmentMenu={() =>
            setShowAttachmentMenu((current) => !current)
          }
          fileKind={fileKind}
          setFileKind={setFileKind}
          selectedFile={selectedFile}
          onFileChange={handleFileChange}
          textForm={textForm}
          onTextFormChange={handleTextFormChange}
          onUploadSubmit={handleUploadSubmit}
          isUploading={isUploading}
          uploadError={uploadError}
          input={input}
          setInput={setInput}
          onChatSubmit={handleChatSubmit}
          isSending={isSending}
          sendError={sendError}
        />
      </main>
    </div>
  );
}
