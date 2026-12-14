<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent Rules: Token Consciousness & Surgical Changes

## 1. Token Consciousness & Context Conservation
- **Surgical Edits Only:** Make targeted, minimal diffs. Modify only the exact lines of code necessary to accomplish the user request.
- **No Whole-File Overwrites:** Prefer `replace_file_content` or `multi_replace_file_content` over complete file rewrites unless creating a brand-new file.
- **Targeted File Viewing:** Never view large files in full without specifying `StartLine` and `EndLine` slices or checking specific line offsets.
- **Concise Responses:** Avoid redundant preamble, robotic filler, and re-explaining code that the user can directly read in the diff. Keep conversational responses high-signal and focused.
- **No Artifact Echoing:** Never re-summarize or regurgitate the contents of generated markdown artifacts in the chat response. Point directly to the artifact link.

## 2. Strict Avoidance of Unnecessary Changes
- **Preserve Existing Architecture & Style:** Respect existing variable names, component structures, class names, and project conventions.
- **No Gratuitous Refactoring:** Do NOT refactor, "clean up", or reformat unrelated code, imports, or files unless the user explicitly asks for it.
- **Protect Working Features:** Never modify or delete unrelated features, comments, types, or dependencies.
- **Zero Configuration Drift:** Do not touch `tsconfig.json`, `next.config.ts`, `package.json`, or environment variables unless required by the task.
- **Do Not Re-invent Wheels:** Reuse existing helper functions (`adminDataStore.ts`, `confetti.ts`, `AlumnexLogo.tsx`, etc.) instead of creating duplicate utilities.

## 3. Tool & Execution Discipline
- **No Polling Loops:** Respect the reactive wakeup system; never poll or loop on task statuses.
- **Verify Before Executing:** Check existing files before creating new ones to prevent duplicate or conflicting files.
- **Maintain Documentation Integrity:** Retain existing docstrings, copyright headers, and developer comments.

