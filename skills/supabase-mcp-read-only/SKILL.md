---
name: supabase-mcp-read-only
description: >-
  Makes the Supabase MCP server read-only for an AI agent, with a server-side
  setting plus local deny rules, and proves the guard works. Use before giving
  an agent database access to read data (reports, stats, video scripts) when it
  must not be able to write.
---

# Supabase MCP, Read-Only Guardrail

1. **Server side:** add `?read_only=true` to the MCP URL, for example `https://mcp.supabase.com/mcp?read_only=true` (user scope config such as `~/.claude.json`, or `.mcp.json`). Then reconnect the server (`/mcp`) and authorize again: the consent screen should now list read scopes only, and the write tools (migrations, deploys, branches) disappear from the tool list. Existing sessions keep the old URL until reconnected.
2. **Local deny rules** (defense in depth), in `permissions.deny` of the settings file: `mcp__supabase__apply_migration`, `create_branch`, `delete_branch`, `merge_branch`, `rebase_branch`, `reset_branch`, `create_project`, `pause_project`, `restore_project`, `deploy_edge_function`, `create_edge_function_secret`, `create_notebook`, `delete_notebook`, `run_notebook`, `submit_feedback`, `delete_feedback`. Keep `execute_sql` allowed: it runs as a read-only transaction.
3. **Test it:** run a harmless write such as `create temp table _guard_test(x int);`. Expected: `cannot execute CREATE TABLE in a read-only transaction`. Report the error text as proof.
4. Back up the config files before editing them, and say that these edits affect every project when they are in user-level files.
5. When reading, select only the public columns you need; leave bio, calendar and other personal fields alone.
