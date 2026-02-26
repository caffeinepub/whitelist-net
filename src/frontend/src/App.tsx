import { useState, useEffect, useCallback } from "react";
import type { Post, Reply, backendInterface } from "./backend.d";
import { useActor } from "./hooks/useActor";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

// ─── Constants ────────────────────────────────────────────────────────────────

const ADMIN_TOKEN = "whitelist-admin-2024";
const ADMIN_STORAGE_KEY = "adminToken";

// ─── Utilities ────────────────────────────────────────────────────────────────

function formatTimestamp(ns: bigint): string {
  const ms = Number(ns) / 1_000_000;
  const d = new Date(ms);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max) + "...";
}

// ─── Types ────────────────────────────────────────────────────────────────────

type View = "board" | "thread";

// ─── Header ───────────────────────────────────────────────────────────────────

interface HeaderProps {
  isAdmin: boolean;
  onAdminClick: () => void;
  onLogout: () => void;
  onLogoClick: () => void;
}

function Header({ isAdmin, onAdminClick, onLogout, onLogoClick }: HeaderProps) {
  return (
    <header
      style={{
        backgroundColor: "var(--paper)",
        borderBottom: "1px solid var(--green)",
        padding: "0.75rem 1.5rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "0.5rem",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Left: site name + tagline */}
      <div>
        <button
          type="button"
          onClick={onLogoClick}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <span
            style={{
              fontFamily: "'Share Tech Mono', 'Courier New', monospace",
              fontSize: "1.5rem",
              fontWeight: 700,
              color: "var(--green)",
              letterSpacing: "-0.02em",
              display: "block",
            }}
          >
            whitelist.net
          </span>
        </button>
        <span
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.7rem",
            color: "var(--ink-muted)",
            letterSpacing: "0.05em",
            display: "block",
            marginTop: "1px",
          }}
        >
          {"// read-only access granted"}
        </span>
      </div>

      {/* Right: admin controls */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        {isAdmin ? (
          <>
            <span
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "0.7rem",
                color: "var(--green)",
                border: "1px solid var(--green)",
                padding: "0.1rem 0.5rem",
                letterSpacing: "0.1em",
                background: "oklch(0.87 0.28 145 / 0.08)",
              }}
            >
              {"● ADMIN"}
            </span>
            <button type="button" className="btn-terminal" onClick={onLogout}>
              [ logout ]
            </button>
          </>
        ) : (
          <button type="button" className="btn-terminal" onClick={onAdminClick}>
            [ admin ]
          </button>
        )}
      </div>
    </header>
  );
}

// ─── Admin Modal ───────────────────────────────────────────────────────────────

interface AdminModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

function AdminModal({ onClose, onSuccess }: AdminModalProps) {
  const [tokenInput, setTokenInput] = useState("");
  const [error, setError] = useState("");

  function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    if (tokenInput === ADMIN_TOKEN) {
      localStorage.setItem(ADMIN_STORAGE_KEY, tokenInput);
      onSuccess();
      onClose();
      toast.success("Admin access granted");
    } else {
      setError("ERR: invalid token — access denied");
      setTokenInput("");
    }
  }

  return (
    <div
      className="modal-overlay"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Admin access modal"
      tabIndex={-1}
    >
      <div className="modal-box">
        {/* Corner decoration */}
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 0,
            height: 0,
            borderStyle: "solid",
            borderWidth: "0 24px 24px 0",
            borderColor: "transparent var(--green) transparent transparent",
          }}
        />

        <h2
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "1rem",
            color: "var(--green)",
            marginBottom: "0.25rem",
            letterSpacing: "0.1em",
          }}
        >
          {"▶ ADMIN ACCESS"}
        </h2>
        <p
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.7rem",
            color: "oklch(0.5 0 0)",
            marginBottom: "1.5rem",
          }}
        >
          enter authorization token
        </p>

        <form onSubmit={handleAuth} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div>
            <label
              htmlFor="admin-token"
              style={{
                display: "block",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "0.7rem",
                color: "oklch(0.6 0 0)",
                marginBottom: "0.4rem",
                letterSpacing: "0.05em",
              }}
            >
              TOKEN:
            </label>
            <input
              id="admin-token"
              type="password"
              className="input-terminal"
              value={tokenInput}
              onChange={(e) => {
                setTokenInput(e.target.value);
                setError("");
              }}
              placeholder="••••••••••••••••••••"
              style={{
                background: "oklch(0.1 0 0)",
                color: "var(--green)",
              }}
            />
          </div>

          {error && (
            <p
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "0.75rem",
                color: "oklch(0.65 0.22 27)",
                margin: 0,
              }}
            >
              {error}
            </p>
          )}

          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
            <button type="submit" className="btn-terminal" style={{ flex: 1 }}>
              [ authenticate ]
            </button>
            <button
              type="button"
              className="btn-terminal"
              onClick={onClose}
              style={{
                background: "none",
                borderColor: "oklch(0.4 0 0)",
                color: "oklch(0.5 0 0)",
              }}
            >
              [ cancel ]
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── New Post Form ─────────────────────────────────────────────────────────────

interface NewPostFormProps {
  actor: backendInterface;
  token: string;
  onSuccess: () => void;
  onCancel: () => void;
}

function NewPostForm({ actor, token, onSuccess, onCancel }: NewPostFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("title and content are required");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await actor.createPost(token, title.trim(), content.trim());
      toast.success("Post created");
      onSuccess();
    } catch (err) {
      console.error(err);
      setError("ERR: failed to create post");
      setSubmitting(false);
    }
  }

  return (
    <div className="form-section">
      <h3
        style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "0.8rem",
          color: "var(--green)",
          marginBottom: "1rem",
          letterSpacing: "0.1em",
        }}
      >
        {"▶ NEW POST"}
      </h3>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div>
          <label
            htmlFor="post-title"
            style={{
              display: "block",
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.7rem",
              color: "var(--ink-muted)",
              marginBottom: "0.3rem",
            }}
          >
            TITLE:
          </label>
          <input
            id="post-title"
            type="text"
            className="input-terminal"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="post title"
            maxLength={200}
          />
        </div>
        <div>
          <label
            htmlFor="post-content"
            style={{
              display: "block",
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.7rem",
              color: "var(--ink-muted)",
              marginBottom: "0.3rem",
            }}
          >
            CONTENT:
          </label>
          <textarea
            id="post-content"
            className="textarea-terminal"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="write your post..."
            rows={4}
          />
        </div>
        {error && <p className="text-error">{error}</p>}
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="submit" className="btn-terminal" disabled={submitting}>
            {submitting ? "[ submitting... ]" : "[ submit ]"}
          </button>
          <button
            type="button"
            className="btn-terminal"
            onClick={onCancel}
            style={{
              background: "none",
              borderColor: "oklch(0.6 0 0)",
              color: "oklch(0.5 0 0)",
            }}
          >
            [ cancel ]
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Reply Form ────────────────────────────────────────────────────────────────

interface ReplyFormProps {
  actor: backendInterface;
  token: string;
  postId: bigint;
  onSuccess: () => void;
  onCancel: () => void;
}

function ReplyForm({ actor, token, postId, onSuccess, onCancel }: ReplyFormProps) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) {
      setError("reply content is required");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await actor.createReply(token, postId, content.trim());
      toast.success("Reply posted");
      onSuccess();
    } catch (err) {
      console.error(err);
      setError("ERR: failed to post reply");
      setSubmitting(false);
    }
  }

  return (
    <div className="form-section" style={{ marginTop: "1rem", marginBottom: 0 }}>
      <h3
        style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "0.75rem",
          color: "var(--green)",
          marginBottom: "0.75rem",
          letterSpacing: "0.1em",
        }}
      >
        {"▶ REPLY"}
      </h3>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        <textarea
          className="textarea-terminal"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="write your reply..."
          rows={3}
        />
        {error && <p className="text-error">{error}</p>}
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="submit" className="btn-terminal" disabled={submitting}>
            {submitting ? "[ posting... ]" : "[ submit reply ]"}
          </button>
          <button
            type="button"
            className="btn-terminal"
            onClick={onCancel}
            style={{
              background: "none",
              borderColor: "oklch(0.6 0 0)",
              color: "oklch(0.5 0 0)",
            }}
          >
            [ cancel ]
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Post Card ─────────────────────────────────────────────────────────────────

interface PostCardProps {
  post: Post;
  isAdmin: boolean;
  actor: backendInterface;
  token: string;
  onOpenThread: (postId: bigint) => void;
  onReplySuccess: () => void;
}

function PostCard({ post, isAdmin, actor, token, onOpenThread, onReplySuccess }: PostCardProps) {
  const [showReply, setShowReply] = useState(false);

  function handleReplySuccess() {
    setShowReply(false);
    onReplySuccess();
  }

  return (
    <article className="post-card">
      {/* Top row: post number + title */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "0.75rem",
          marginBottom: "0.5rem",
        }}
      >
        <span className="post-num" style={{ whiteSpace: "nowrap", marginTop: "1px" }}>
          #{String(post.number)}
        </span>
        <button
          type="button"
          onClick={() => onOpenThread(post.id)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
            textAlign: "left",
            flex: 1,
          }}
        >
          <h2
            style={{
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              fontWeight: 600,
              fontSize: "0.95rem",
              color: "var(--ink)",
              margin: 0,
              lineHeight: 1.3,
              transition: "color 0.1s",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--green)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--ink)")}
          >
            {post.title}
          </h2>
        </button>
      </div>

      {/* Content preview */}
      <p
        style={{
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          fontSize: "0.85rem",
          color: "oklch(0.3 0 0)",
          lineHeight: 1.5,
          margin: "0 0 0.75rem 1.8rem",
        }}
      >
        {truncate(post.content, 150)}
      </p>

      {/* Bottom row: metadata */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.4rem",
          marginLeft: "1.8rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.7rem",
            color: "var(--ink-muted)",
          }}
        >
          <span>
            <span style={{ color: "var(--green)" }}>{String(post.replyCount)}</span> replies
          </span>
          <span>{formatTimestamp(post.timestamp)}</span>
        </div>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <button
            type="button"
            className="btn-terminal"
            onClick={() => onOpenThread(post.id)}
            style={{ fontSize: "0.7rem", padding: "0.15rem 0.5rem" }}
          >
            [ view thread ]
          </button>
          {isAdmin && (
            <button
              type="button"
              className="btn-terminal"
              onClick={() => setShowReply((v) => !v)}
              style={{ fontSize: "0.7rem", padding: "0.15rem 0.5rem" }}
            >
              {showReply ? "[ cancel ]" : "[ reply ]"}
            </button>
          )}
        </div>
      </div>

      {/* Inline reply form */}
      {showReply && (
        <div style={{ marginTop: "0.75rem" }}>
          <ReplyForm
            actor={actor}
            token={token}
            postId={post.id}
            onSuccess={handleReplySuccess}
            onCancel={() => setShowReply(false)}
          />
        </div>
      )}
    </article>
  );
}

// ─── Board View ────────────────────────────────────────────────────────────────

interface BoardViewProps {
  isAdmin: boolean;
  actor: backendInterface;
  token: string;
  onOpenThread: (postId: bigint) => void;
}

function BoardView({ isAdmin, actor, token, onOpenThread }: BoardViewProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showNewPost, setShowNewPost] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await actor.listPosts();
      const sorted = [...result].sort((a, b) =>
        Number(b.lastActivity - a.lastActivity)
      );
      setPosts(sorted);
    } catch (err) {
      console.error(err);
      setError("ERR: failed to load posts");
    } finally {
      setLoading(false);
    }
  }, [actor]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  function handleNewPostSuccess() {
    setShowNewPost(false);
    loadPosts();
  }

  return (
    <main style={{ maxWidth: "860px", margin: "0 auto", padding: "1.5rem 1rem" }}>
      {/* Board header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.25rem",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <div>
          <span
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.7rem",
              color: "var(--ink-muted)",
              letterSpacing: "0.1em",
            }}
          >
            /board/ — general
          </span>
        </div>
        {isAdmin && !showNewPost && (
          <button
            type="button"
            className="btn-terminal"
            onClick={() => setShowNewPost(true)}
          >
            [ + new post ]
          </button>
        )}
      </div>

      {/* New post form */}
      {isAdmin && showNewPost && (
        <NewPostForm
          actor={actor}
          token={token}
          onSuccess={handleNewPostSuccess}
          onCancel={() => setShowNewPost(false)}
        />
      )}

      {/* Loading state */}
      {loading && (
        <p className="loading-text">loading posts...</p>
      )}

      {/* Error state */}
      {!loading && error && (
        <p
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.85rem",
            color: "oklch(0.65 0.22 27)",
          }}
        >
          {error}
        </p>
      )}

      {/* Empty state */}
      {!loading && !error && posts.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem 1rem",
            borderTop: "1px solid oklch(0.87 0.28 145 / 0.3)",
            borderBottom: "1px solid oklch(0.87 0.28 145 / 0.3)",
          }}
        >
          <p
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              color: "var(--ink-muted)",
              fontSize: "0.85rem",
            }}
          >
            {"// no posts yet."}{" "}
            {isAdmin ? "create the first post above." : "check back later."}
          </p>
        </div>
      )}

      {/* Post list */}
      {!loading && !error && posts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {posts.map((post) => (
            <PostCard
              key={String(post.id)}
              post={post}
              isAdmin={isAdmin}
              actor={actor}
              token={token}
              onOpenThread={onOpenThread}
              onReplySuccess={loadPosts}
            />
          ))}
        </div>
      )}

      {/* Footer */}
      <footer
        style={{
          marginTop: "3rem",
          paddingTop: "1rem",
          borderTop: "1px solid oklch(0.87 0.28 145 / 0.3)",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.65rem",
            color: "var(--ink-muted)",
          }}
        >
          © 2026. Built with{" "}
          <span style={{ color: "var(--green)" }}>♥</span>{" "}
          using{" "}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--green)", textDecoration: "none" }}
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </main>
  );
}

// ─── Thread View ───────────────────────────────────────────────────────────────

interface ThreadViewProps {
  postId: bigint;
  isAdmin: boolean;
  actor: backendInterface;
  token: string;
  onBack: () => void;
}

function ThreadView({ postId, isAdmin, actor, token, onBack }: ThreadViewProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showReply, setShowReply] = useState(false);

  const loadThread = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await actor.getPost(postId);
      setPost(result.post);
      setReplies(result.replies);
    } catch (err) {
      console.error(err);
      setError("ERR: failed to load thread");
    } finally {
      setLoading(false);
    }
  }, [actor, postId]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  function handleReplySuccess() {
    setShowReply(false);
    loadThread();
  }

  return (
    <main style={{ maxWidth: "860px", margin: "0 auto", padding: "1.5rem 1rem" }}>
      {/* Back link */}
      <button
        type="button"
        className="btn-terminal"
        onClick={onBack}
        style={{
          marginBottom: "1.25rem",
          background: "none",
          color: "var(--green)",
          borderColor: "oklch(0.87 0.28 145 / 0.5)",
          fontSize: "0.75rem",
        }}
      >
        [ ← back to board ]
      </button>

      {loading && <p className="loading-text">loading thread...</p>}

      {!loading && error && (
        <p
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            color: "oklch(0.65 0.22 27)",
            fontSize: "0.85rem",
          }}
        >
          {error}
        </p>
      )}

      {!loading && !error && post && (
        <>
          {/* Original post */}
          <article
            style={{
              background: "oklch(0.97 0.004 90)",
              border: "1px solid var(--green)",
              borderTop: "2px solid var(--green)",
              padding: "1.25rem",
              marginBottom: "1rem",
            }}
          >
            {/* OP header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginBottom: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <span className="post-num" style={{ fontSize: "0.85rem" }}>
                #{String(post.number)}
              </span>
              <h1
                style={{
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  fontWeight: 700,
                  fontSize: "1.1rem",
                  color: "var(--ink)",
                  margin: 0,
                  flex: 1,
                }}
              >
                {post.title}
              </h1>
              <span
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "0.7rem",
                  color: "var(--green)",
                  background: "oklch(0.87 0.28 145 / 0.08)",
                  border: "1px solid oklch(0.87 0.28 145 / 0.4)",
                  padding: "0.1rem 0.4rem",
                  whiteSpace: "nowrap",
                }}
              >
                OP
              </span>
            </div>

            {/* Content */}
            <div
              style={{
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                fontSize: "0.9rem",
                color: "oklch(0.2 0 0)",
                lineHeight: 1.65,
                whiteSpace: "pre-wrap",
                marginBottom: "0.75rem",
              }}
            >
              {post.content}
            </div>

            {/* OP footer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "0.5rem",
                paddingTop: "0.75rem",
                borderTop: "1px solid oklch(0.87 0.28 145 / 0.3)",
              }}
            >
              <div
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "0.7rem",
                  color: "var(--ink-muted)",
                  display: "flex",
                  gap: "1rem",
                }}
              >
                <span>{formatTimestamp(post.timestamp)}</span>
                <span>
                  <span style={{ color: "var(--green)" }}>{String(post.replyCount)}</span> replies
                </span>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  className="btn-terminal"
                  onClick={() => setShowReply((v) => !v)}
                  style={{ fontSize: "0.7rem", padding: "0.15rem 0.5rem" }}
                >
                  {showReply ? "[ cancel reply ]" : "[ + reply ]"}
                </button>
              )}
            </div>
          </article>

          {/* Reply form */}
          {showReply && (
            <ReplyForm
              actor={actor}
              token={token}
              postId={post.id}
              onSuccess={handleReplySuccess}
              onCancel={() => setShowReply(false)}
            />
          )}

          {/* Replies section */}
          <section>
            <div
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "0.7rem",
                color: "var(--ink-muted)",
                marginBottom: "0.75rem",
                letterSpacing: "0.08em",
              }}
            >
              — {replies.length} {replies.length === 1 ? "reply" : "replies"} —
            </div>

            {replies.length === 0 && (
              <p
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  color: "var(--ink-muted)",
                  fontSize: "0.8rem",
                  padding: "1.5rem 0",
                  borderTop: "1px solid oklch(0.87 0.28 145 / 0.2)",
                }}
              >
                {"// no replies yet."}
              </p>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {replies.map((reply, idx) => (
                <article key={String(reply.id)} className="reply-item">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      marginBottom: "0.4rem",
                    }}
                  >
                    <span className="post-num" style={{ fontSize: "0.75rem" }}>
                      &gt;&gt;{idx + 1}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Share Tech Mono', monospace",
                        fontSize: "0.65rem",
                        color: "var(--ink-muted)",
                      }}
                    >
                      {formatTimestamp(reply.timestamp)}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: "'Space Grotesk', system-ui, sans-serif",
                      fontSize: "0.85rem",
                      color: "oklch(0.2 0 0)",
                      lineHeight: 1.6,
                      whiteSpace: "pre-wrap",
                      marginLeft: "1.8rem",
                    }}
                  >
                    {reply.content}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <footer
        style={{
          marginTop: "3rem",
          paddingTop: "1rem",
          borderTop: "1px solid oklch(0.87 0.28 145 / 0.3)",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.65rem",
            color: "var(--ink-muted)",
          }}
        >
          © 2026. Built with{" "}
          <span style={{ color: "var(--green)" }}>♥</span>{" "}
          using{" "}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--green)", textDecoration: "none" }}
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </main>
  );
}

// ─── App Root ──────────────────────────────────────────────────────────────────

export default function App() {
  const { actor, isFetching } = useActor();
  const [view, setView] = useState<View>("board");
  const [selectedPostId, setSelectedPostId] = useState<bigint | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Initialize admin state from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (stored === ADMIN_TOKEN) {
      setIsAdmin(true);
    }
  }, []);

  function handleOpenThread(postId: bigint) {
    setSelectedPostId(postId);
    setView("thread");
  }

  function handleBack() {
    setView("board");
    setSelectedPostId(null);
  }

  function handleLogout() {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setIsAdmin(false);
    toast("Logged out of admin mode");
  }

  function handleAdminSuccess() {
    setIsAdmin(true);
  }

  const token = isAdmin ? ADMIN_TOKEN : "";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--paper)",
      }}
    >
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "oklch(0.06 0 0)",
            color: "var(--green)",
            border: "1px solid var(--green)",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.8rem",
          },
        }}
      />

      <Header
        isAdmin={isAdmin}
        onAdminClick={() => setShowAdminModal(true)}
        onLogout={handleLogout}
        onLogoClick={handleBack}
      />

      {/* Loading actor */}
      {isFetching && !actor && (
        <div style={{ maxWidth: "860px", margin: "0 auto", padding: "2rem 1rem" }}>
          <p className="loading-text">connecting to network...</p>
        </div>
      )}

      {/* Main views — only render when actor is ready */}
      {actor && view === "board" && (
        <BoardView
          isAdmin={isAdmin}
          actor={actor}
          token={token}
          onOpenThread={handleOpenThread}
        />
      )}

      {actor && view === "thread" && selectedPostId !== null && (
        <ThreadView
          postId={selectedPostId}
          isAdmin={isAdmin}
          actor={actor}
          token={token}
          onBack={handleBack}
        />
      )}

      {showAdminModal && (
        <AdminModal
          onClose={() => setShowAdminModal(false)}
          onSuccess={handleAdminSuccess}
        />
      )}
    </div>
  );
}
