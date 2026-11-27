<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Tool & Context Retrieval Rules

## Context Pre-fetching with Scribe

When you need to explore or analyze codebase symbols, function definitions, or dependency graphs, execute `scribe` via the terminal execution tool **instead of reading full files or executing raw searches**.

### Usage Guidelines:

1. **Targeted Symbol Analysis:**
   Run `scribe --covering-set "path/to/file.ts:functionName" --stdout` to get the AST covering set for a specific function/class and its imports.
2. **File-Level Dependencies:**
   Run `scribe --covering-set "path/to/file.tsx" --granularity file --stdout` to view the minimal dependency tree of a component or file.
3. **Active Git Changes:**
   Run `scribe --covering-set-diff --stdout` to pull context for modified code.

## Modern CLI Tooling (Mandatory)

Always use modern installed CLI tools instead of legacy unix utilities:

- **`rg` (ripgrep)**: Use instead of `grep` for searching string literals, error messages, and configurations.
- **`fd`**: Use instead of `find` for locating files, directories, and paths.
- **`eza`**: Use instead of `ls` when inspecting directory contents and file metadata.
- **`jq`**: Use for inspecting, querying, and manipulating JSON files.

# Git Commit Conventions

All commits must follow these standards:

1. **Author**: Commit with the configured git author (`Ahmad Nazar <ahmadfaraznazar@gmail.com>`).
2. **Entity-Scoped Prefix**: Prefix commit summaries with the specific domain entity being modified rather than generic labels like `UI:`.
   - Examples: `Attendance:`, `Employees:`, `Leave:`, `Departments:`, `Reports:`, `Geofence:`, `Users:`, `Audit:`
3. **Format**:

   ```
   <Entity>: <Imperative concise summary>

   <Detailed paragraph description explaining the rationale, architecture, UX improvements, and technical changes>
   ```

4. **Explicit Approval Required**: Never execute `git commit` without asking. Always prompt and wait for explicit user confirmation before committing changes to git.
