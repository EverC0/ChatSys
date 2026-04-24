import type { ChatMessage } from "@/lib/types";

type Props = {
  messages: ChatMessage[];
  isSending: boolean;
  documentsError: string;
};

export function ChatMessagesArea({
  messages,
  isSending,
  documentsError,
}: Props) {
  if (messages.length === 0) {
    return (
      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 py-16">
        <div className="flex flex-1 items-center justify-center">
          <div className="max-w-2xl text-center">
            <div className="mb-6 flex justify-center text-5xl">
              💬
            </div>
            <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Start your conversation
            </h2>
            <p className="mt-6 text-base leading-8 text-white/60">
              Upload documents or paste text to begin. Then ask questions about your content using Claude or OpenAI.
            </p>
            {documentsError ? (
              <div className="mt-6 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {documentsError}
              </div>
            ) : (
              <p className="mt-6 text-sm text-white/40">
                Use the + button below to add documents
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col py-8">
      <div className="space-y-6">
        {messages.map((message, index) => {
          const isAssistant = message.role === "assistant";

          return (
            <article
              key={`${message.role}-${index}`}
              className="flex gap-4"
            >
              {/* Avatar */}
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-sm font-medium">
                {isAssistant ? "🤖" : "👤"}
              </div>

              {/* Message Content */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-2">
                  {isAssistant ? "Assistant" : "You"}
                </p>
                <div className="prose prose-invert max-w-none">
                  <p className="whitespace-pre-wrap text-base leading-7 text-white/90">
                    {message.content}
                  </p>
                </div>

                {/* Sources */}
                {isAssistant && message.sources && message.sources.length > 0 && (
                  <div className="mt-4 rounded-lg border border-white/8 bg-white/[0.02] p-3">
                    <p className="text-xs font-semibold text-white/60 mb-2">
                      Sources
                    </p>
                    <div className="space-y-2">
                      {message.sources.map((source, i) => (
                        <div
                          key={i}
                          className="text-xs text-white/50 border-l-2 border-white/20 pl-2"
                        >
                          <p className="font-medium text-white/70">
                            {source.document_title}
                          </p>
                          <p className="mt-1 line-clamp-2 text-white/40">
                            {source.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}

        {isSending ? (
          <article className="flex gap-4">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-sm">
              🤖
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-2">
                Assistant
              </p>
              <div className="flex gap-1.5 text-white/40">
                <span className="inline-block h-2 w-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: "0s" }} />
                <span className="inline-block h-2 w-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: "0.2s" }} />
                <span className="inline-block h-2 w-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          </article>
        ) : null}
      </div>
    </section>
  );
}
