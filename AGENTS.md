# Open Console Gateway — agent guidance

Treat current code as authoritative. Commands live in `package.json`; mechanical boundaries (no Tauri `invoke()` in `src/`, no Tailwind preflight, bilingual doc parity, and entry-doc link checks) are enforced by `scripts/repo-hygiene.test.mjs` (`pnpm run test:tooling`). Keep only irreducible judgment calls here:

- **API surface**: Dashboard uses HTTP `/dashboard/api/v4` with CAS mutations (`/dashboard/api/v3` is a 410 tombstone). Do not add V2/V3 REST routes, Tauri `invoke` commands, remote sync, or an Admin API. Keep `contract:v3:generate/check` and `contract:v4:generate/check` aligned with `schema/`.
- **Provider & Plan identity**: Provider and Plan share `provider_id`; adapter implementations stay static/sealed while user-defined Provider data binds Configurable HTTP.
- **Security & compatibility**: Preserve authentication, Key obfuscation/redaction, URL validation, cooldown state writes, SSE pass-through, and data integrity.
- **Bilingual user docs**: Update paired English and `.zh-CN.md` guides for any user-visible change; keep capability tables in `docs/user/`, not root `README*.md`.
