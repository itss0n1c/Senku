# Senku

Senku is a Bun and TypeScript Discord bot that speaks as Senku Ishigami. It uses recent Discord messages, a rolling channel summary, and scoped long-term memories to decide when to join a conversation and what to say. It can react, send several short messages, and use web and memory tools while composing a response.

## Runtime and code map

- `lib/index.ts` is the executable entry point. Importing it starts the bot. `lib/bot/start.ts` applies PostgreSQL migrations before logging in to Discord through `@warsam-e/echo`, registers commands, and starts the conversation coordinator. `lib/bot/senku.ts` configures the Discord client, and `lib/cmds/index.ts` registers the default ping command.
- `lib/conversation/coordinator.ts` handles message and typing events per channel. Nonempty human DMs can trigger a turn. Guild messages can trigger a turn by mentioning the bot, containing the word “Senku,” or being sent in a channel named exactly `senku`. The coordinator waits for a quiet period, fetches up to 30 recent messages, and asks the model to ignore, react, or reply. It uses cancellation and generation checks to discard stale work and caps delivery at four messages of 2,000 characters each.
- `lib/agent/index.ts` defines the separate participation, response, and summary calls. `lib/agent/model.ts` configures DeepSeek via TanStack AI's OpenAI-compatible adapter. ArkType response schemas live in `lib/agent/schemas.ts`. `lib/agent/context.ts` serializes speakers, replies, and mentions, and includes supported Discord images in the response call. The persona and Discord writing guidance live in `lib/system.md`.
- `lib/tools/memory.ts` implements `recall_memory`, `remember`, and summary persistence. Automatic recall and explicit search share the same visibility filter. Private and channel memories are matched by channel, guild memories by guild, and public memories can travel across conversations. All scopes also apply the current-user filter to memories with a user ID. Keep that audience filtering in both read paths when changing memory behavior.
- `lib/tools/web.ts` implements `search_web` through SearXNG and `read_url` for HTTP(S) pages. `lib/db/schema.ts` defines the Drizzle tables for durable memories and per-channel summaries. Generated migrations and snapshots live in `migrations/`.

## Local workflow

- Use `bun install --frozen-lockfile` to install dependencies, `bun run check` for Biome, `bun run dev` for watch mode, and `bun run start` for a normal run. Use Biome's tabs and single quotes. TypeScript imports include the `.ts` extension, and aliases prefixed with `$` resolve under `lib/`.
- `lib/utils/env.ts` validates `BOT_TOKEN`, `DEEPSEEK_API_KEY`, `DATABASE_URL`, and `SEARXNG_BASE_URL`. `NODE_ENV` defaults to `development`. Keep local environment values out of commits and logs.
- Run `bun run db:generate` after changing the schema. `bun run db:migrate` applies migrations to the configured database. Startup also applies migrations, so use test credentials and a test database for local integration checks.
- The Dockerfile installs production dependencies from `bun.lock` and runs the same `bun start` entry point with the migrations bundled.
