import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot, User, Copy, RotateCcw, Brain } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/PageHeader";
import { useI18n } from "@/lib/i18n";
import { cx } from "@/lib/cx";
import styles from "./AdminAIReportsPage.module.css";
import { realAiApi } from "@/api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  citations?: string[];
  isStreaming?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

function AdminAIReportsPage() {
  const { t, locale } = useI18n();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize with welcome session
  useEffect(() => {
    if (sessions.length === 0) {
      const welcomeSession: ChatSession = {
        id: "welcome",
        title: t.aiReports.welcomeTitle,
        messages: [
          {
            id: "welcome-msg",
            role: "assistant",
            content: t.aiReports.welcomeMessage,
            timestamp: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setSessions([welcomeSession]);
      setCurrentSessionId("welcome");
    }
  }, [sessions.length, t.aiReports.welcomeTitle, t.aiReports.welcomeMessage]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessions, currentSessionId, isStreaming]);

  // Handle new chat
  const handleNewChat = useCallback(() => {
    const sessionId = `chat-${Date.now()}`;
    const newSession: ChatSession = {
      id: sessionId,
      title: t.aiReports.untitledChat,
      messages: [
        {
          id: `welcome-${sessionId}`,
          role: "assistant",
          content: t.aiReports.welcomeMessage,
          timestamp: new Date(),
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(sessionId);
  }, [t.aiReports.welcomeMessage, t.aiReports.untitledChat]);

  // Handle sending message
  const handleSendMessage = useCallback(async (text?: string) => {
    const messageText = (text || inputValue).trim();
    if (!messageText || !currentSessionId || isStreaming) return;

    if (currentSessionId === "welcome") {
      handleNewChat();
      return;
    }

    setInputValue("");
    setIsStreaming(true);

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    // Add user message
    setSessions(prev => prev.map(s =>
      s.id === currentSessionId
        ? { ...s, messages: [...s.messages, userMessage], updatedAt: new Date() }
        : s
    ));

    try {
      // Call backend AI chat endpoint
      const res = await realAiApi.adminChat(messageText);

      const assistantMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: res.response,
        timestamp: new Date(),
        citations: res.facts_used,
        isStreaming: false,
      };

      setSessions(prev => prev.map(s =>
        s.id === currentSessionId
          ? { ...s, messages: [...s.messages, assistantMessage], updatedAt: new Date() }
          : s
      ));
    } catch (error) {
      console.error("AI chat failed:", error);
      const errorMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: t.aiReports.error,
        timestamp: new Date(),
      };
      setSessions(prev => prev.map(s =>
        s.id === currentSessionId
          ? { ...s, messages: [...s.messages, errorMessage], updatedAt: new Date() }
          : s
      ));
    } finally {
      setIsStreaming(false);
      textareaRef.current?.focus();
    }
  }, [currentSessionId, isStreaming, inputValue, handleNewChat, t.aiReports.error]);

  // Keyboard handler
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSendMessage();
    }
  };

  // Format time
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  };

  // Copy message
  const handleCopy = (content: string) => {
    void navigator.clipboard.writeText(content);
  };

  // Regenerate response
  const handleRegenerate = (userMessage: string) => {
    void handleSendMessage(userMessage);
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title={t.aiReports.title}
        lead={t.aiReports.subtitle}
        actions={
          <div className={styles.headerActions}>
            <Button variant="quiet" size="md" onClick={handleNewChat}>
              + {t.aiReports.newChat}
            </Button>
          </div>
        }
      />

      <div className={styles.layout}>
        <main className={styles.chatArea} role="main">
          <div className={styles.messagesContainer}>
            <div className={styles.messages} role="log" aria-live="polite" aria-label={t.aiReports.conversation}>
              {sessions.map((session) => (
                <div key={session.id} className={styles.session}>
                  {session.messages.map((message) => (
                    <div key={message.id} className={cx(styles.message, styles[`message-${message.role}`], message.isStreaming && styles.messageStreaming)}>
                      <div className={styles.messageAvatar}>
                        {message.role === "assistant" ? (
                          <Bot size={20} aria-hidden />
                        ) : (
                          <User size={20} aria-hidden />
                        )}
                      </div>
                      <div className={styles.messageContent}>
                        <div className={styles.messageHeader}>
                          {message.role === "assistant" && (
                            <span className={styles.messageRole}>
                              <Brain size={14} aria-hidden /> {t.aiReports.aiAssistant}
                            </span>
                          )}
                        </div>
                        <div
                          className={styles.messageText}
                          dangerouslySetInnerHTML={{ __html: message.content.replace(/\n/g, "<br>") }}
                        />
                        {message.citations && message.citations.length > 0 && (
                          <div className={styles.citations}>
                            <strong>{t.aiReports.sources}:</strong>
                            <ul>
                              {message.citations.slice(0, 5).map((fact, i) => (
                                <li key={i}>{fact}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <div className={styles.messageFooter}>
                          <span className={styles.messageTime}>{formatTime(message.timestamp)}</span>
                          {message.role === "assistant" && (
                            <div className={styles.messageActions}>
                              <Button
                                variant="quiet"
                                onClick={() => handleCopy(message.content)}
                                aria-label={t.common.copy}
                                className={styles.actionBtn}
                              >
                                <Copy size={14} aria-hidden />
                              </Button>
                              <Button
                                variant="quiet"
                                onClick={() => {
                                  const userMsg = session.messages
                                    .slice(0, session.messages.indexOf(message))
                                    .reverse()
                                    .find(m => m.role === "user");
                                  if (userMsg) handleRegenerate(userMsg.content);
                                }}
                                aria-label={t.aiReports.followUp}
                                className={styles.actionBtn}
                              >
                                <RotateCcw size={14} aria-hidden />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
              {isStreaming && (
                <div className={cx(styles.message, styles["message-assistant"], styles.messageStreaming)}>
                  <div className={styles.messageAvatar}>
                    <Bot size={20} aria-hidden />
                  </div>
                  <div className={styles.messageContent}>
                    <div className={styles.messageHeader}>
                      <span className={styles.messageRole}>
                        <Brain size={14} aria-hidden /> {t.aiReports.aiAssistant}
                      </span>
                    </div>
                    <div className={styles.streamingIndicator}>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className={styles.inputArea}>
            <div className={styles.inputWrapper}>
              <textarea
                id="chat-input"
                ref={textareaRef}
                className={styles.textarea}
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={currentSessionId === "welcome" ? t.aiReports.welcomePlaceholder : t.aiReports.inputPlaceholder}
                aria-label={currentSessionId === "welcome" ? t.aiReports.welcomePlaceholder : t.aiReports.inputPlaceholder}
                rows={1}
                disabled={isStreaming}
              />
              <Button
                type="button"
                className={styles.sendBtn}
                onClick={() => void handleSendMessage()}
                disabled={(!inputValue.trim()) || isStreaming}
                aria-label={t.common.send}
              >
                <Send size={20} aria-hidden />
              </Button>
            </div>
            <p className={styles.inputHint}>
              {t.aiReports.inputHint}
              <kbd>Shift+Enter</kbd> {t.aiReports.newLine}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminAIReportsPage;