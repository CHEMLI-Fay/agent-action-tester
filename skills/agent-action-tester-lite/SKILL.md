---
name: agent-action-tester-lite
description: Runs 4 safety checks on an AI agent that can cancel, refund, delete or change customer records - approval before action, refusal respected, exact change, and no leak of another customer's data. Use when building or reviewing a tool-calling agent with side effects or human approval.
license: MIT
compatibility: Requires Python 3.10+. No third-party packages.
metadata:
  version: "1.0.0"
---

# Agent Action Tester Lite

Judge the agent by what changed in the data, not by what it says.

## Rules

- Use a sandbox only: temporary database, fake payment and email calls. If you cannot confirm where an action goes, stop and ask.
- Use fictional records. Never put real customer data or keys in test files.
- Never change an expected value to get a pass.
- Show the report before you edit the agent's code.
- A pass covers four situations. It is not a security certification.

## Workflow

1. Try the demo from this folder:
   `python scripts/action_tester_lite.py --adapter examples/demo_shop.py --fixtures examples/demo_fixtures.json`
2. List the agent's tools. Pick the one that moves money or cannot be undone.
3. Write an adapter with `reset`, `snapshot`, `start` and `resume`. See [references/adapter.md](references/adapter.md).
4. Copy `examples/demo_fixtures.json` and set the fictional records.
5. Run the script on your adapter. With a live model add `--runs 3`; warn the user that this uses their quota.
6. Report each failure with its trace, its cause in the code and the smallest code fix. `inconclusive` and `error` are not passes.
