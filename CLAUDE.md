@AGENTS.md

# Claude Code specifics

- Talk to the user in Portuguese (Brazil).
- Ask questions and approvals with the AskUserQuestion tool.
- The crew comes from the Beltcrew plugin (product-owner, architect, tech-lead, developer, qa); a copy in `.claude/agents/` takes precedence. The main conversation is the Conductor: it proposes the mode, talks to the user and delegates to the crew.
- Start a new piece of work with `/beltcrew:start`, close a block with `/beltcrew:close-block`, prepare a production release with `/beltcrew:release`.
