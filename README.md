# skills

My curated agent skills, installed with [`npx skills`](https://github.com/vercel-labs/skills).

## What's included

| Folder | Skills | Source |
| --- | --- | --- |
| `global` | `commit-messages` | Own |
| | `grill-me` | [mattpocock/skills](https://github.com/mattpocock/skills), with `grill-me` and `grilling` merged into one skill |
| | `grill-with-docs` | [mattpocock/skills](https://github.com/mattpocock/skills), with `grill-with-docs`, `grilling` and `domain-modeling` merged into one skill |
| | `handoff`, `teach`, `to-questionnaire`, `wait-what`, `writing-for-agents` | [mattpocock/skills](https://github.com/mattpocock/skills) (rest of `productivity`), plus `grilling` on its own, since engineering skills call it |
| | `ask-matt`, `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `implement`, `implement-spec`, `improve-codebase-architecture`, `pr`, `prototype`, `research`, `retro`, `setup-matt-pocock-skills`, `tdd`, `to-spec`, `to-tickets`, `triage`, `wayfinder`, `wizard` | [mattpocock/skills](https://github.com/mattpocock/skills) (all of `engineering`; its `grill-with-docs` is the merged one above) |
| | `antislop` and its 6 modules (`antislop-code`, `-copywriting`, `-human`, `-layoutmobile`, `-pixel`, `-ui`) | [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop) |
| `golang` | All 46 `golang-*` skills | [samber/cc-skills-golang](https://github.com/samber/cc-skills-golang) |
| `react` | `vercel-composition-patterns`, `vercel-react-best-practices`, `vercel-react-native-skills`, `vercel-react-view-transitions` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| | `no-use-effect` | [alejandrobailo/no-use-effect](https://github.com/alejandrobailo/no-use-effect) |
| `vue` | All 8 skills | [vuejs-ai/skills](https://github.com/vuejs-ai/skills) |

Skills from other repos are copied unchanged unless noted. All are MIT licensed (see each folder's `LICENSE` or the `license` field in `SKILL.md`), except `no-use-effect`, whose upstream has no license.

## Install

Global skills, for every project:

```bash
npx skills add https://github.com/kychongdev/skills/tree/main/skills/global --skill '*' -g -y
```

A framework folder, for the current project (swap `react` for `golang` or `vue`):

```bash
npx skills add https://github.com/kychongdev/skills/tree/main/skills/react --skill '*' -y
```

Pick individual skills:

```bash
npx skills add kychongdev/skills --skill golang-testing --skill golang-error-handling
```

## Adding a skill

Put it at `skills/<folder>/<name>/SKILL.md`. Skill names must be unique across the repo, since the CLI installs by name.

For a skill from another repo, also add it to [`sources.json`](sources.json) so it stays in sync.

## Keeping upstream skills in sync

[`sources.json`](sources.json) lists every upstream repo, the commit last copied, and where each skill goes. To pull in upstream changes:

```bash
node scripts/sync.mjs                  # every source
node scripts/sync.mjs vuejs-ai/skills  # one source
git diff                               # review, then commit
```

The script replaces each tracked skill folder with the upstream copy (local edits to those folders are overwritten), rebuilds the merged `grill-me` and `grill-with-docs`, and lists new upstream skills in watched folders that are not tracked yet.

A [weekly GitHub Action](.github/workflows/sync-upstream.yml) runs the same sync every Monday and opens a pull request when anything changed. Run it any time from the Actions tab.
