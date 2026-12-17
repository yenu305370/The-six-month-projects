# Day 73 accepted gaps

Each item is intentionally excluded from this day's completion claim. The
reason records why it is deferred; the follow-up describes what is needed
before the API is used as a production service.

| Gap | Reason for exclusion | Impact and required follow-up |
|---|---|---|
| Persistent database and file storage | Day 73 focuses on authorization and event ownership; in-memory repositories keep the training app deterministic and need no external service. | All user, dish, and order state resets on restart. Add persistent repository adapters, migrations, backup/restore, and storage policies before production. |
| Durable event delivery / transactional outbox | The event-emitter/queue split demonstrates layer ownership without adding a database or outbox infrastructure to this exercise. | A process failure between the state change and asynchronous queue enqueue can lose a notification. Add an outbox and replay/monitoring before relying on delivery guarantees. |
| Production browser and mail delivery infrastructure | The two-profile page and local queue behavior are verification tools, not production deployments or a real mail-provider configuration. | Run the documented two-account room check locally; provision and monitor production browser hosting, mail credentials, and queue/Redis before launch. |
| Multiple AI provider adapters | Provider portability is not part of the Day 73 authorization/event acceptance criteria. | `AiService` remains coupled to Gemini; add an adapter and provider-specific tests if another provider is required. |

These are accepted scope exclusions, not silently passing acceptance checks.
