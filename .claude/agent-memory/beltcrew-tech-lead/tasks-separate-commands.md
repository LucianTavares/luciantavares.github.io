---
name: tasks-separate-commands
description: When splitting tasks, list for each one the approval-bound commands to run before, during and after it
metadata:
  type: feedback
---

Each task in `tasks.md` separates the commands needing user approval into before, during and after.

**Why:** the Conductor stated (2026-12-04, block B1) that developers are subagents that cannot talk to the user; approvals are obtained by the Conductor.

**How to apply:** put command boundaries at task edges, keep "during" as empty as possible, and tell the Developer to send the task back with the exact command if a new one is needed. In handoffs, also say that folders are created by writing files (a Developer ran `mkdir -p` without approval in B1/T2).
