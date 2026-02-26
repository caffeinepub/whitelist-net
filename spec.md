# whitelist.net

## Current State
New project. Frontend scaffold exists (React + Tailwind + TypeScript). Backend is empty.

## Requested Changes (Diff)

### Add
- Backend: posts store with sequential post numbers, timestamps, reply tracking, admin token auth ("whitelist-admin-2024")
- Backend: CRUD for posts and replies — list posts, get post+replies, create post, create reply
- Frontend: Board view listing all threads sorted by most recent activity (latest reply bumps)
- Frontend: Thread view showing a single post with all replies
- Frontend: Admin mode — token entry modal, unlocked via localStorage, "New Post" and "Reply" forms
- Frontend: Sci-fi green aesthetic: off-white background (#f0efe8), black text, matrix-green (#00ff41) accents, monospace font
- Frontend: Header with "whitelist.net" and tagline "// read-only access granted"
- Frontend: Mobile-friendly responsive layout

### Modify
- Nothing existing to modify

### Remove
- Nothing

## Implementation Plan
1. Generate Motoko backend with:
   - Post type: id, postNumber, title, content, timestamp, replyCount, lastActivity
   - Reply type: id, postId, content, timestamp
   - Admin token validation ("whitelist-admin-2024")
   - Queries: listPosts (sorted by lastActivity desc), getPost (with replies)
   - Updates: createPost, createReply (both require valid admin token)

2. Build frontend:
   - App.tsx with router: board view ("/") and thread view ("/:id")
   - BoardView: list posts as thread cards (post#, title, content preview, reply count, timestamp)
   - ThreadView: full post + all replies
   - AdminModal: token input, stored in localStorage
   - NewPostForm + ReplyForm (admin only)
   - CSS: off-white bg, black text, #00ff41 borders/highlights/buttons, monospace font
   - Header component with site name, tagline, admin button

## UX Notes
- Board feels like 4chan/old-school imageboard: compact cards with a green border accent
- Post numbers displayed as #1, #2, #3...
- Timestamps human-readable (e.g. "Feb 26 2026, 14:32")
- No clutter — no sidebars, minimal chrome
- Admin login is subtle (small "[ admin ]" link in header corner)
- Admin mode shows a green "ADMIN MODE" indicator in header
- Thread bumped to top on new reply
- Mobile: single column, touch-friendly tap targets
