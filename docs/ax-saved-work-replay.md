# Replay a saved Journeeze Work read

Use `jevitate publish journeeze-replay-work <fixture-id> --json` from a configured host. An operator supplies an absolute `JOURNEEZE_AX_REPLAY_FIXTURE` path and its independently reviewed SHA-256 in `JOURNEEZE_AX_REPLAY_FIXTURE_SHA256`. The pinned file selects the exact fixture, HTTPS MCP resource, project, item, and expected state. The host supplies `JOURNEEZE_MCP_URL` and its scoped credential through the existing Journeeze client configuration. The URL must equal the reviewed resource. Keep the credential out of the fixture.

The supported operation is `work_get_work_item` for a guide Work item. The two ordered inputs are `project_id` and `item_id`. The done-check reference is `journeeze.work.state`; the expected value is a recognized numeric Work state. For example, `1` means Needs you. The descriptor identifies the actor as `agent` and surface as `mcp`, since the action exercises the remote MCP operation. Set `sourceKind` explicitly to `real` or `synthetic` and provide a unique saved `runId`.

```json
{
  "version": 1,
  "fixtureId": "guide-work-read",
  "authorityRef": "work.read",
  "resource": "https://staging.example.test/mcp",
  "expectedState": 1,
  "descriptor": {
    "contractVersion": 1,
    "operationId": "work_get_work_item",
    "runId": "staging-guide-read-001",
    "actorKind": "agent",
    "surface": "mcp",
    "authorityRef": "work.read",
    "sourceKind": "synthetic",
    "doneCheckRef": "journeeze.work.state",
    "inputs": [
      {"name": "project_id", "value": "11111111-1111-4111-8111-111111111111"},
      {"name": "item_id", "value": "guide:22222222-2222-4222-8222-222222222222"}
    ]
  }
}
```

The command reads the Work item, then opens a fresh MCP session to read it independently for verification. Exit 0 requires the second read to return the exact item and expected state. An unmet check exits 2 and a refused fixture exits 64. The JSON result includes the replay events. Save it with the other run evidence when needed. This command makes no product write, exposes no new Jevitate MCP tool, and does not approve or ingest evidence.

For an optional report, set the descriptor's `tenantId`, exact Work project as `productId`, `jobId`,
`outcomeId`, and `runId`. Add `--ax-report-out <file>` to atomically create a private local observation
file. A refused, malformed, or mismatched second read cannot produce a verified outcome. A measured
state different from the expected state is recorded as a verified unachieved outcome. Use
`jevitate ax-report` with the same saved IDs to compare the cohort.
