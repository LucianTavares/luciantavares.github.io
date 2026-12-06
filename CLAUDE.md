@AGENTS.md

# Claude Code specifics

- Talk to the user in Portuguese (Brazil).
- Ask high-risk questions and approvals with the AskUserQuestion tool. Take low-risk decisions yourself and record them (`AGENTS.md` section 2).
- Low-risk local commands that are not in `.claude/settings.json` may still show a permission prompt: add the project's own safe scripts there instead of asking each time.
- The crew comes from the Beltcrew plugin (product-owner, architect, tech-lead, developer, qa); a copy in `.claude/agents/` takes precedence. The main conversation is the Conductor: it chooses the mode, talks to the user and delegates to the crew.
- Start a new piece of work with `/beltcrew:start`, close a block with `/beltcrew:close-block`, prepare a production release with `/beltcrew:release`.
