"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { sendAiChat, type AiChatMessage, type Batch } from "@/lib/api";
import { cn } from "@/lib/utils";

function renderInline(text: string, keyPrefix: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
    index % 2 === 1 ? (
      <strong key={`${keyPrefix}-bold-${index}`} className="font-semibold">
        {part}
      </strong>
    ) : (
      <span key={`${keyPrefix}-text-${index}`}>{part}</span>
    ),
  );
}

function FormattedMessage({ content }: { content: string }) {
  return (
    <div className="space-y-1.5">
      {content.split("\n").map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        const bulletMatch = trimmed.match(/^[-•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <p key={index} className="flex gap-1.5">
              <span aria-hidden>•</span>
              <span>{renderInline(bulletMatch[1] ?? "", `bullet-${index}`)}</span>
            </p>
          );
        }
        return <p key={index}>{renderInline(trimmed, `line-${index}`)}</p>;
      })}
    </div>
  );
}

const FALLBACK_ERROR = "FarmerVai could not answer right now. Please try again in a moment.";

export default function AiChatSidebar({ batch }: { batch: Batch }) {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    `How should I store fresh ${batch.cropName.toLowerCase()}?`,
    `Give me a simple recipe using ${batch.cropName}.`,
    `How long does ${batch.cropName} stay fresh?`,
  ];

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) {
      element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
    }
  }, [messages, isSending, errorMessage, isOpen]);

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || isSending) return;

    const previousMessages = messages;
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setErrorMessage(null);
    setIsSending(true);

    try {
      const { reply } = await sendAiChat({
        batchId: batch._id,
        message: text,
        history: previousMessages,
      });
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : FALLBACK_ERROR);
      setInput(text);
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  const loginHref = `/login?redirectTo=${encodeURIComponent(
    pathname ?? `/batches/${batch._id}`,
  )}`;

  return (
    <>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Chat with FarmerVai"
          title="Chat with FarmerVai"
          className="fixed right-5 bottom-5 z-50 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:scale-105 hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Sparkles className="size-6" aria-hidden />
        </button>
      ) : null}

      {isOpen ? (
        <>
          <button
            type="button"
            aria-label="Close chat"
            onClick={() => setIsOpen(false)}
            className="animate-in fixed inset-0 z-40 h-full w-full bg-foreground/50 duration-200 fade-in"
          />
          <aside
            role="dialog"
            aria-label={`FarmerVai — ${batch.cropName} assistant`}
            className="animate-in fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-border bg-background shadow-2xl duration-300 slide-in-from-right"
          >
            <header className="flex items-center gap-3 bg-primary p-4 text-primary-foreground">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-foreground/15">
                <Bot className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="leading-tight font-semibold">FarmerVai</h2>
                <p className="truncate text-xs text-primary-foreground/80">
                  {batch.cropName} · storage tips &amp; simple recipes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-primary-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <X className="size-4" aria-hidden />
              </button>
            </header>

            {isPending ? (
              <div className="flex-1 space-y-3 p-4" aria-label="Loading chat">
                <Skeleton className="h-16 w-3/4 rounded-lg" />
                <Skeleton className="ml-auto h-10 w-1/2 rounded-lg" />
                <Skeleton className="h-16 w-2/3 rounded-lg" />
              </div>
            ) : !user ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
                  <Bot className="size-7" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold text-foreground">Log in to chat with FarmerVai</h3>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  Ask how to store {batch.cropName.toLowerCase()} or for a simple recipe using it.
                </p>
                <Link
                  href={loginHref}
                  className={cn(buttonVariants(), "mt-5 h-10 rounded-full px-5")}
                >
                  Login
                </Link>
              </div>
            ) : (
              <>
                <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
                  <div className="mr-auto max-w-[85%] rounded-lg rounded-bl-sm bg-muted px-3.5 py-2.5 text-sm text-foreground">
                    Assalamu alaikum! I&apos;m FarmerVai. Ask me how to store this{" "}
                    {batch.cropName.toLowerCase()} or for a simple recipe using it.
                  </div>

                  {messages.length === 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isSending}
                          onClick={() => void sendMessage(suggestion)}
                          className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {messages.map((message, index) =>
                    message.role === "user" ? (
                      <div
                        key={index}
                        className="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-primary px-3.5 py-2.5 text-sm whitespace-pre-line text-primary-foreground"
                      >
                        {message.content}
                      </div>
                    ) : (
                      <div
                        key={index}
                        className="mr-auto max-w-[85%] rounded-lg rounded-bl-sm bg-muted px-3.5 py-2.5 text-sm text-foreground"
                      >
                        <FormattedMessage content={message.content} />
                      </div>
                    ),
                  )}

                  {isSending ? (
                    <div
                      className="mr-auto flex items-center gap-1.5 rounded-lg rounded-bl-sm bg-muted px-4 py-3"
                      aria-label="FarmerVai is thinking"
                    >
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
                      <span className="ml-1 text-xs text-muted-foreground">
                        FarmerVai is thinking...
                      </span>
                    </div>
                  ) : null}

                  {errorMessage ? (
                    <div
                      role="alert"
                      className="mr-auto max-w-[85%] rounded-lg rounded-bl-sm bg-(--status-danger-bg) px-3.5 py-2.5 text-sm text-(--status-danger-fg)"
                    >
                      {errorMessage}
                    </div>
                  ) : null}
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 border-t border-border p-3"
                >
                  <Input
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={`Ask about ${batch.cropName}...`}
                    aria-label={`Ask FarmerVai about ${batch.cropName}`}
                    disabled={isSending}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim() || isSending}
                    aria-label="Send message"
                    className="size-10 shrink-0 rounded-full"
                  >
                    <Send className="size-4" aria-hidden />
                  </Button>
                </form>
              </>
            )}
          </aside>
        </>
      ) : null}
    </>
  );
}
