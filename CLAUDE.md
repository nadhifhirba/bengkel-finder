@AGENTS.md

## Worktrees
Worktree directory: `.worktrees/` (gitignored)

Active branches:
- `feature/bantu-gue-ui` → `.worktrees/bantu-gue-ui`
- `feature/bmkg-weather` → `.worktrees/bmkg-weather`
- `feature/flood-data` → `.worktrees/flood-data`

To launch parallel agents: `claude --worktree .worktrees/<branch> "task"`
To merge when done: `git merge feature/<name>` from main
