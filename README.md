# skills

My curated agent skills, installable with the [`skills` CLI](https://github.com/vercel-labs/skills) (`npx skills`).

Skills are grouped into folders:

| Folder | What it is | How to install |
| --- | --- | --- |
| `skills/global/` | Skills I want everywhere | Install all of them, globally |
| `skills/<framework>/` (e.g. `react/`) | Language or framework specific | Pick the folder you need, per project |

```
skills/
├── global/
│   ├── commit-messages/SKILL.md
│   └── grill-me/SKILL.md
├── golang/
│   ├── golang-testing/SKILL.md
│   └── ... (46 golang-* skills)
├── react/
│   ├── vercel-composition-patterns/SKILL.md
│   ├── vercel-react-best-practices/SKILL.md
│   ├── vercel-react-native-skills/SKILL.md
│   └── vercel-react-view-transitions/SKILL.md
└── vue/
    ├── vue-best-practices/SKILL.md
    └── ... (8 skills)
```

## Install

Requires Node.js 22.20 or later.

### Global skills (every project)

```bash
npx skills add https://github.com/kychongdev/skills/tree/main/skills/global --skill '*' -g -y
```

### A framework set (current project)

```bash
npx skills add https://github.com/kychongdev/skills/tree/main/skills/react --skill '*' -y
```

Swap `react` for any other folder under `skills/`. Add `-g` to install it for every project instead.

### Pick by hand

```bash
# See every skill in the repo
npx skills add kychongdev/skills --list

# Choose interactively
npx skills add kychongdev/skills

# Or by name pattern (here: every skill whose name contains "react")
npx skills add kychongdev/skills --skill '*react*'
```

Add `-a claude-code` (or another agent name) to any command to skip the agent prompt.

## Adding a skill

1. Create `skills/<folder>/<skill-name>/SKILL.md`. Use `global` or a framework folder; make a new folder for a new framework.
2. Start the file with frontmatter:

   ```markdown
   ---
   name: react-forms
   description: What the skill does and when the agent should use it.
   ---
   ```

3. **Skill names must be unique across the whole repo.** The CLI installs by `name`, not by folder, so two skills called `testing` would overwrite each other. Prefix framework skills with the folder name (`react-forms`, `python-testing`); this also makes `--skill 'react-*'` work. Skills copied from other repos keep their upstream `name` (e.g. `vercel-react-best-practices`) so they are easy to compare with the source.
4. The folder name should match `name`.

Check that the CLI finds it:

```bash
npx skills add ./skills/react --list
```

## Credits

- `skills/global/grill-me` is adapted from [mattpocock/skills](https://github.com/mattpocock/skills) (`grill-me` and `grilling` merged into one skill). MIT License, see the skill's `LICENSE` file.
- `skills/react/vercel-*` are copied unchanged from [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) (`composition-patterns`, `react-best-practices`, `react-native-skills`, `react-view-transitions`). MIT License, as declared in each `SKILL.md`.
- `skills/golang/golang-*` are copied unchanged from [samber/cc-skills-golang](https://github.com/samber/cc-skills-golang) (all 46 skills). MIT License, see `skills/golang/LICENSE`.
- `skills/vue/*` are copied unchanged from [vuejs-ai/skills](https://github.com/vuejs-ai/skills) (all 8 skills). MIT License, see `skills/vue/LICENSE`.
