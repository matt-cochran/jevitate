---
"@jevitate/cli": minor
"jevitate": minor
---

Make the OpenRouter host configurable (#893). Keys whose workspace is restricted to a regional host
(for example `us.openrouter.ai`) were refused on every generation call. Set `OPENROUTER_BASE_URL`
or `ai.openrouter.baseUrl` in `~/.jevitate/config.json` (default `https://openrouter.ai/api/v1`;
the env var wins; a value that is not a plain https URL is refused) and generation, Jev through
OpenRouter and the key checks all use it. `jevitate ai status` now also sends one minimal
generation request (`max_tokens: 1`) for the generation key, and reports a key the provider refuses
to generate with as `unusable` (with `httpStatus` and the provider's `reason`, exit 2) instead of
`valid`.
