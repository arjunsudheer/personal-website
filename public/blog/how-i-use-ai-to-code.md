# How I Use AI to Code

There is no doubt that AI has massively increased productivity for software engineers. However,
simply prompting often does not yield consistent or adequate results. With rapidly changing software
releases, the need for effective tests, and the constant work of documentation, AI can quickly turn
a well-maintained project into “slop.” We’ve all seen those LinkedIn posts of an AI agent “fixing”
some bug with a 300,000+ line commit diff. That is why how we use AI matters just as much as the
tools themselves. I want to share how I use AI to improve my productivity while keeping my code
reliable and maintainable.

I was first introduced to AI coding tools through "vibe coding," where you prompt an AI agent and
accept its output at face value. Of course, this approach falls short for more complex projects that
need to be maintained over time. The biggest shift in how I use AI came when I realized the
importance of retaining my own judgment. AI tools often lack the judgment needed to make sound
design decisions and evaluate tradeoffs. I've found that AI works best when I make those decisions
myself, whether that's choosing a design pattern, defining an API, or structuring interfaces to keep
the code maintainable. AI can then write the code faster than I could manually. The key is that I
remain responsible for the design and tradeoffs, while the AI agent handles the implementation.

## The Harness

I use three harnesses: GitHub Copilot, Codex, and Antigravity. I have one shared configuration which
I keep up to date in the
[`ai/` directory of my dotfiles repository](https://github.com/arjunsudheer/dotfiles/tree/main/ai).

For security purposes, I run all agents within a sandboxed environment. I enable assisted reviews,
which use an LLM-judge to auto-approve safe commands and request approval only for potentially
destructive commands or commands that need to run outside the sandbox. This allows me to run agents
cost-effectively without sacrificing their ability to complete the task.

I use auto mode (GitHub Copilot calls it "Copilot Fusion"), which routes my prompt to the most
appropriate model based on the scope and difficulty of the task. This allows me to run agents in a
cost-effective manner.

I also lean heavily on plan mode. That gives me a chance to catch bad assumptions early, tighten the
scope, and make sure the work stays aligned with the real problem. I get better oversight and more
reliable results when I force the model to think in stages, using chain-of-thought prompting,
instead of jumping straight into code. When I want a small or localized change, I often rely on
inline prompts and `TODO` comments.

Once the models actually start making edits, I rely on the `AGENTS.md` file to make them follow the
repository's conventions and existing design decisions. In other words, AGENTS.md is the local
grounding layer which prevents the agent from drifting into generic responses. I write a custom
AGENTS.md file for each project.

## My Custom Agent Configuration

### Software Design and Review

If I only used prompt text, every session would start from scratch. I avoid that by using skills and
custom subagents.

I use a custom skill called `software-design`, based on John Ousterhout's _A Philosophy of Software
Design_.

When I'm building or refactoring something, the workflow runs in five steps:

1. **Research current docs first.** Check up-to-date docs before editing so the agent doesn't lean
   on deprecated APIs. I use the `Context7` CLI for this task, with the `fetch `MCP server as a
   backup.
2. **Check the design before writing code.** Ask whether the change fits the existing structure or
   whether it calls for a refactor I should approve first.
3. **Implement the change** using the repo's conventions.
4. **Add focused tests and useful comments/docs** directly as part of the change, covering expected
   behavior, edge cases, and non-obvious decisions. I have the `playwright` MCP server configured
   for the agent to run end-to-end tests.
5. **Run a design review loop.** Hand the original request, the diff, and the affected public
   interfaces to a read-only `design-reviewer` subagent.

### The `design-reviewer` subagent

I have defined a custom subagent called the `design-reviewer`. It only reads files and inspects git
diffs without editing them. Its job is to check the diff against the design principles and red flags
to identify potential issues. It then sends its findings back to the main agent, creating a loop to
iteratively refine the implementation. The main agent addresses suggested local fixes, reruns tests,
and sends the updated diff back for another pass.

### Guardrails with Hooks

I use hooks to enforce boundaries related to potentially destructive commands and hiding secrets.

I keep a few shared Python `PreToolUse` scripts backed by a small adapter, that reads and responds
to the slightly different JSON payload formats across Codex, Copilot, and Antigravity:

- `block-env-read.py` denies reading `.env` files across all three harnesses so secrets don't
  accidentally get pulled into context
- `ask-rm-permission.py`prompts before `rm`, `rmdir`, or `unlink` to prevent potentially destructive
  actions from going unchecked
- `ask-git-writes.py`lets read-only git commands run and asks for approval on anything that writes
  or modifies the repo

On top of those global safety checks, I add repo-level `PostToolUse` hooks, such as when I want to
run a formatter or lint script after an edit. If either fails, the error is sent straight back to
the agent so formatting and lint issues get fixed right away instead of piling up at the end.

## The Impact

For me, the real value of AI is not speed for speed’s sake. It is leverage. I can prototype faster,
understand unfamiliar code faster, and spend more time on the important parts of building software.
That improves the quality of my work because it gives me more room to think about product decisions,
edge cases, and design quality.

None of this replaces reading the diff. I'm still deciding what actually belongs in the codebase and
pushing back when a solution is more complicated than the problem. The whole point of putting
structure around the tools is to move faster without letting the repo slowly get worse every time I
open an agent.

The best AI workflow is not the one that delegates the most. It is the one that keeps me clear
enough to stay in control while moving faster than I could on my own.
