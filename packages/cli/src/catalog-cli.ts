import { registerResistanceDelivery } from "./ax-resistance-cli.js";
import { writeFile } from "node:fs/promises";
import { Command } from "commander";
import { ok, fail } from "./envelope.js";
import { MissingCredentialError } from "@jevitate/ai-core";
import { GatewaySelectionError, JEV_PROVIDER_FLAG_HELP, emitJson, emitUsageLine, jevProviderArg, resolveJourneysDir, type CliDeps } from "./cli-shared.js";
import { intArg, positiveIntArg } from "./cli-args.js";
import { CATALOG_ID_RE } from "@jevitate/journey";
import { DRAFT_OUTCOMES_DEFAULT, DRAFT_OUTCOMES_MAX, DRAFT_OUTCOMES_MIN, draftJobOutcomes, renderDraftJobOutcomes } from "./job-draft-api.js";
import { CATALOG_EXPORT_FORMATS, exportCatalogBundle, isPlainProductName, renderCatalogExport, type CatalogExportFormat } from "./catalog-bundle-api.js";
import { JOURNEEZE_DEFAULT_URL, connectJourneeze, publishToJourneeze, renderPublishJourneeze } from "./journeeze-api.js";
import { JourneezeError } from "./journeeze-connect.js";
import { buildJevSetup, jevCacheDir, type JevSetup } from "./jev-advisor.js";
import { analyzeCatalog, renderCatalogAnalysis, ANALYZE_PAIR_CAP } from "./catalog-analysis.js";
import { CatalogDraftArgsError, CatalogDraftExistsError, CatalogInputError, UnknownCatalogItemError, writeCatalogDraft } from "./catalog.js";
import { StaleCatalogReviewError, approveCatalogItem, catalogJourneysDir, catalogLayout, loadCatalog, resolveCatalogDir, DEPRECATED_PROJECT_DIR_HELP } from "./catalog-api.js";
import { strictCatalogViolations, buildCatalogStatus, buildJobReview, buildPersonaReview, renderCatalogStatus, renderJobReview, renderPersonaReview } from "./catalog-review.js";
import { ApprovalFindingsError } from "./pre-approval.js";
import { EXIT_CODES } from "./exit-codes.js";
import { withProjectFlags, type ResolvedLayout } from "./project-layout.js";
import {
  ApprovalArgsError,
  approvalRefusal,
  approvalsReportVerified,
  checkNonInteractiveReason,
  describeProvenance,
  inMcpInvocation,
  makeApprovalConfirm,
  parseAllowedChannels,
  renderApprovals,
} from "./approval-provenance.js";

/**
 * #433 — the catalog commands: `persona review|approve <id>`, `job review|approve <id>` and
 * `catalog status`. Approving is a person's act: these approve commands are CLI only (no MCP tool;
 * MCP gets the read-only `review_persona`, `review_job` and `catalog_status`).
 */

const DIR_HELP = "the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/); its journeys/ are the Journeys";

/**
 * #437/#469: `--allow-channels` help (catalog status; check uses the same text). `pr-review` is a channel a
 * caller can ALLOW, never one it can claim: jevitate records it only after verifying the approving
 * review through the forge API (in CI) — no flag or MCP argument sets it.
 */
export const ALLOW_CHANNELS_HELP =
  "#437: with --require-approvals, the approval channels that pass (comma list of tty, non-interactive, mcp, ci, pr-review; default tty). #469: pr-review is recorded only by jevitate after it verifies an approving review of the merged PR through the forge API — never set by a caller";

/** #434/#435: `--readiness` / `--real` / `--jev-provider` help. */
export const READINESS_FLAG_HELP =
  "#434: add the Readiness section — deterministic checks with INCOSE GtWR rule findings, and (with --real and a judgment key) advisory Jev questions with probabilities";
export const REAL_JEV_FLAG_HELP =
  "#434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs";

/** The Jev layer of a catalog command (`--real`), its answer cache under the catalog's data dir. */
export function jevSetupFor(deps: CliDeps, catalogDir: string | null, o: { real?: boolean; jevProvider?: string }): Promise<JevSetup> {
  return buildJevSetup(deps, { ...(o.real === undefined ? {} : { real: o.real }), ...(o.jevProvider === undefined ? {} : { jevProvider: o.jevProvider }), cacheDir: jevCacheDir(catalogDir) });
}

/** A repeatable option's accumulator (`--check a --check b`). */
function collectRepeatable(value: string, previous: readonly string[]): string[] {
  return [...previous, value];
}

function refuse(program: Command, err: unknown, fallbackCode: string): void {
  const refusal = approvalRefusal(err);
  if (err instanceof JourneezeError) {
    // #464: the specific Journeeze refusal (E_JOURNEEZE_*, E_CONNECT_NEEDS_TTY) — its code, and the
    // exit code that class carries (exit-codes.ts). The message is already scrubbed of the key.
    emitJson(program, fail(err.code, err.message));
  } else if (refusal !== null) {
    emitJson(program, fail(refusal.code, refusal.message));
  } else if (err instanceof GatewaySelectionError || err instanceof MissingCredentialError) {
    emitJson(program, fail("E_AI_SETUP_REQUIRED", err.message));
  } else if (err instanceof UnknownCatalogItemError) {
    emitJson(program, fail(err.code, err.message));
  } else if (err instanceof CatalogInputError || err instanceof StaleCatalogReviewError || err instanceof CatalogDraftArgsError || err instanceof CatalogDraftExistsError) {
    emitJson(program, fail(err.code, err.message));
  } else if (err instanceof ApprovalFindingsError) {
    // #433: a refusal on the item's findings — exit 1 (a gating finding), like E_JOURNEY_WEAK.
    emitJson(program, fail(err.code, err.message));
    process.exitCode = EXIT_CODES.defects;
  } else {
    emitJson(program, fail(fallbackCode, String(err instanceof Error ? err.message : err)));
  }
}

function registerItemCommands(program: Command, deps: CliDeps, kind: "persona" | "job"): void {
  const group = program
    .command(kind)
    .description(
      kind === "persona"
        ? "#433: catalog personas (.jevitate/personas.json) — review a persona's sheet, approve it (a person's sign-off, bound to its content hash)"
        : "#433: catalog jobs — job stories in .jevitate/jobs.json (\"When …, I want to …, so I can ….\") — review a job's sheet, approve it (bound to its content hash)",
    );
  const code = kind === "persona" ? "E_PERSONA" : "E_JOB";
  const argsCode = kind === "persona" ? "E_PERSONA_REVIEW_ARGS" : "E_JOB_REVIEW_ARGS";

  const load = (layout: ResolvedLayout) => loadCatalog(layout.catalogDir, layout.journeysDir);
  const sheet = async (layout: ResolvedLayout, id: string, action: "review" | "persona approve" | "job approve", opts: { readiness: boolean; jev: JevSetup }) => {
    const catalog = await load(layout);
    if (kind === "persona") {
      const review = await buildPersonaReview(catalog, id, action, opts);
      return { catalog, review, render: (style: "markdown" | "text") => renderPersonaReview(review, style) };
    }
    const review = await buildJobReview(catalog, id, action, opts);
    return { catalog, review, render: (style: "markdown" | "text") => renderJobReview(review, style) };
  };

  withProjectFlags(
    group
      .command("review <id>")
      .description(
        kind === "persona"
          ? "a persona's review sheet: who it is, the jobs it serves, the Journeys linked to it, its approval state (stale = needs re-review), the pre-approval findings, its content hash"
          : "a job's review sheet: its story, its personas and which have a promoted Journey for it, the gaps, its Journeys, its approval state, the pre-approval findings, its content hash",
      )
      .option("--dir <path>", DEPRECATED_PROJECT_DIR_HELP),
  )
    .option("--markdown", "render the sheet as Markdown")
    .option("--out <file>", "write the sheet (JSON with --json, Markdown with --markdown, else text) to this file")
    .option("--readiness", READINESS_FLAG_HELP)
    .option("--real", REAL_JEV_FLAG_HELP)
    .option("--jev-provider <provider>", JEV_PROVIDER_FLAG_HELP, jevProviderArg)
    .option("--json", "emit a JSON envelope (the schema-checked sheet)")
    .action(async function (this: Command, id: string) {
      const { dir, project, journeysDir, json, markdown, out: outFile, readiness, real, jevProvider } = this.opts<{ dir?: string; project?: string; journeysDir?: string; json?: boolean; markdown?: boolean; out?: string; readiness?: boolean; real?: boolean; jevProvider?: string }>();
      if (json === true && markdown === true) {
        emitJson(program, fail(argsCode, "--json and --markdown are exclusive: pick one rendering"));
        return;
      }
      const layout = catalogLayout(program, deps, { dir, project, journeysDir });
      if (layout === null) return;
      try {
        const jev = await jevSetupFor(deps, layout.catalogDir, { real, jevProvider });
        const { review, render } = await sheet(layout, id, "review", { readiness: readiness === true, jev });
        const rendered = json ? `${JSON.stringify(review, null, 2)}\n` : render(markdown ? "markdown" : "text");
        if (outFile !== undefined) await writeFile(outFile, rendered, { mode: 0o600 });
        if (json) emitJson(program, ok(review));
        else if (outFile !== undefined) program.configureOutput().writeOut?.(`review sheet for ${kind} '${review.id}' written to ${outFile} (content hash ${review.contentHash})\n`);
        else program.configureOutput().writeOut?.(rendered);
        emitUsageLine(program, review.jev);
        // #434: a review never fails on its findings (readiness and Jev answers are advice).
        process.exitCode = 0;
      } catch (err) {
        refuse(program, err, `${code}_REVIEW`);
      }
    });

  withProjectFlags(
    group
      .command("approve <id>")
      .description(
        `approve a ${kind} (a person's sign-off; CLI only, never an MCP tool): shows its review sheet, runs the pre-approval findings, then records {contentHash, at} in ${kind === "persona" ? "personas.json" : "its jobs file"}. Editing it later makes it — and its Journeys — "needs re-review"`,
      )
      .option("--dir <path>", DEPRECATED_PROJECT_DIR_HELP),
  )
    .option("--reviewed-hash <hash>", `the content hash of the review sheet you read; refused (E_CATALOG_REVIEW_STALE) if the ${kind} changed since`)
    .option("--accept-findings <reason>", "approve although pre-approval findings need an acknowledgment, recording the reason with the approval")
    .option("--real", `${REAL_JEV_FLAG_HELP}; a conflicting/duplicate pair classification at or above the documented threshold then needs --accept-findings`)
    .option("--jev-provider <provider>", JEV_PROVIDER_FLAG_HELP, jevProviderArg)
    .option(
      "--non-interactive-approval <reason>",
      "#437: approve without a terminal confirmation (a scripted setup), recorded as channel non-interactive (ci under a CI marker) with the reason — never as a person's; check --require-approvals fails it. A coding agent never uses this",
    )
    .option("--json", "emit a JSON envelope")
    .action(async function (this: Command, id: string) {
      const { dir, project, journeysDir, json, reviewedHash: hashFlag, acceptFindings, real, jevProvider, nonInteractiveApproval } = this.opts<{
        dir?: string;
        project?: string;
        journeysDir?: string;
        json?: boolean;
        reviewedHash?: string;
        acceptFindings?: string;
        real?: boolean;
        jevProvider?: string;
        nonInteractiveApproval?: string;
      }>();
      let reviewedHash = hashFlag?.trim().toLowerCase();
      if (reviewedHash !== undefined && !/^[0-9a-f]{64}$/.test(reviewedHash)) {
        emitJson(program, fail(argsCode, "--reviewed-hash needs the 64-hex content hash a review sheet shows"));
        return;
      }
      if (acceptFindings !== undefined && acceptFindings.trim() === "") {
        emitJson(program, fail(argsCode, "--accept-findings needs a reason"));
        return;
      }
      const layout = catalogLayout(program, deps, { dir, project, journeysDir });
      if (layout === null) return;
      try {
        checkNonInteractiveReason(nonInteractiveApproval);
        const action = kind === "persona" ? "persona approve" : "job approve";
        // #434/#435: every approval shows readiness and the catalog analysis; Jev only with --real.
        const jev = await jevSetupFor(deps, layout.catalogDir, { real, jevProvider });
        const { catalog, review, render } = await sheet(layout, id, action, { readiness: true, jev });
        if (!json) {
          // Human mode: the sheet (with its findings) is shown before approving; the approval binds to what was shown.
          program.configureOutput().writeOut?.(`${render("text")}\n`);
          reviewedHash ??= review.contentHash;
        }
        const result = await approveCatalogItem(kind, catalog, id, {
          ...(reviewedHash === undefined ? {} : { reviewedHash }),
          ...(acceptFindings === undefined ? {} : { acceptFindings }),
          jev,
          // #437: a typed confirmation on a TTY (or the escape hatch), recorded as provenance.
          confirm: makeApprovalConfirm(deps.approval, nonInteractiveApproval === undefined ? {} : { nonInteractiveReason: nonInteractiveApproval }),
        });
        emitUsageLine(program, review.jev);
        if (json) emitJson(program, ok(result));
        else {
          program.configureOutput().writeOut?.(
            `approved ${kind} '${id}' (content hash ${result.approval.contentHash}; ${describeProvenance(result.approval.provenance)})${result.previousStatus === "stale" ? " — re-approved: its Journeys no longer need re-review on its account" : ""}\n`,
          );
          process.exitCode = 0;
        }
      } catch (err) {
        refuse(program, err, `${code}_APPROVE`);
      }
    });

  if (kind === "job") registerJobDraftOutcomes(group, program, deps);
}

/**
 * #465b: `job draft-outcomes <jobId>` — 1–3 desired outcomes drafted by the generation model and
 * written into the jobs file as `provenance: ai_draft` for the team to review. It never approves
 * (MCP `draft_job_outcomes` mirrors it; approving stays `job approve`, CLI only).
 */
function registerJobDraftOutcomes(group: Command, program: Command, deps: CliDeps): void {
  withProjectFlags(
    group
      .command("draft-outcomes <jobId>")
      .description(
        `#465: draft ${DRAFT_OUTCOMES_MIN}–${DRAFT_OUTCOMES_MAX} desired outcomes for a job with the generation model and write them into its jobs file marked provenance ai_draft, for the team to review. Never approves: an approved job becomes "needs re-review"`,
      )
      .option("--dir <path>", DEPRECATED_PROJECT_DIR_HELP),
  )
    .option("--count <n>", `how many outcomes to draft (${DRAFT_OUTCOMES_MIN}-${DRAFT_OUTCOMES_MAX}, default ${DRAFT_OUTCOMES_DEFAULT})`, intArg({ min: DRAFT_OUTCOMES_MIN, max: DRAFT_OUTCOMES_MAX }))
    .option("--real", "draft with the live OpenRouter generation gateway (requires keys)", false)
    .option("--fake-ai", "draft with the deterministic fake generator (pipeline smoke only)", false)
    .option("--json", "emit a JSON envelope")
    .action(async function (this: Command, jobId: string) {
      const { dir, project, journeysDir, json, count, real, fakeAi } = this.opts<{ dir?: string; project?: string; journeysDir?: string; json?: boolean; count?: number; real?: boolean; fakeAi?: boolean }>();
      if (!CATALOG_ID_RE.test(jobId)) {
        emitJson(program, fail("E_JOB_DRAFT_ARGS", `<jobId> must be a catalog id (1-64 of [A-Za-z0-9._-], starting alphanumeric), got ${JSON.stringify(jobId)}`));
        return;
      }
      if ((real === true) === (fakeAi === true)) {
        emitJson(program, fail("E_JOB_DRAFT_ARGS", "drafting needs exactly one generation gateway: --real (live) or --fake-ai (deterministic)"));
        return;
      }
      const layout = catalogLayout(program, deps, { dir, project, journeysDir });
      if (layout === null) return;
      try {
        const result = await draftJobOutcomes(
          {
            catalogDir: layout.catalogDir,
            journeysDir: layout.journeysDir,
            jobId,
            count: count ?? DRAFT_OUTCOMES_DEFAULT,
            ai: { real: real === true, fakeAi: fakeAi === true },
          },
          deps,
        );
        if (json) emitJson(program, ok(result));
        else program.configureOutput().writeOut?.(renderDraftJobOutcomes(result));
        process.exitCode = 0;
      } catch (err) {
        refuse(program, err, "E_JOB_DRAFT");
      }
    });
}

export function registerCatalogCommands(program: Command, deps: CliDeps): void {
  registerItemCommands(program, deps, "persona");
  registerItemCommands(program, deps, "job");

  const catalog = program.command("catalog").description("#433: the human-vetted catalog of personas, jobs and the Journeys linked to them");
  withProjectFlags(
    catalog
      .command("status")
      .description("the jobs × personas matrix (which have a promoted Journey), approved jobs with no promoted Journey, Journeys linked to nothing, dangling links and stale approvals")
      .option("--dir <path>", DEPRECATED_PROJECT_DIR_HELP),
  )
    .option("--require-approvals", "#437: exit 1 when a promoted Journey or an approved persona/job has a missing or stale approval, or one made over a channel not allowed (--allow-channels)")
    .option("--allow-channels <list>", ALLOW_CHANNELS_HELP)
    .option(
      "--strict",
      "#523: exit 1 when a persona/job approval is stale, or a promoted Journey links a catalog entry that is not approved (a draft) or links no job / no persona — the repo-wide gate on what the review sheet flags",
    )
    .option("--json", "emit a JSON envelope (the schema-checked report)")
    .action(async function (this: Command) {
      const { dir, project, journeysDir, json, requireApprovals, allowChannels, strict } = this.opts<{ dir?: string; project?: string; journeysDir?: string; json?: boolean; requireApprovals?: boolean; allowChannels?: string; strict?: boolean }>();
      try {
        if (allowChannels !== undefined && requireApprovals !== true) throw new ApprovalArgsError("--allow-channels needs --require-approvals");
        const layout = catalogLayout(program, deps, { dir, project, journeysDir });
        if (layout === null) return;
        const allowed = requireApprovals === true ? parseAllowedChannels(allowChannels) : undefined;
        const catalog = await loadCatalog(layout.catalogDir, layout.journeysDir);
        // #437: every recorded approval and how it was made; with --require-approvals, the violations.
        // #469: with pr-review allowed, each recorded pr-review approval is re-verified through the forge.
        const approvals = await approvalsReportVerified([catalog], allowed, { ...(deps.approval ?? {}), catalogDir: catalog.dir });
        const strictReport = strict === true ? { strict: { violations: strictCatalogViolations(catalog) } } : {};
        const report = { ...buildCatalogStatus(catalog), approvals, ...strictReport };
        const failed = (approvals.requirement?.violations.length ?? 0) > 0 || (strictReport.strict?.violations.length ?? 0) > 0;
        if (json) emitJson(program, ok(report));
        else program.configureOutput().writeOut?.(`${renderCatalogStatus(report)}${renderApprovals(approvals)}`);
        process.exitCode = failed ? EXIT_CODES.defects : 0;
      } catch (err) {
        refuse(program, err, "E_CATALOG_STATUS");
      }
    });

  // #523: a DRAFT persona or job (never an approval) — so a Journey can link one before a person vets it.
  withProjectFlags(
    catalog
      .command("draft <kind> <id>")
      .description(
        "#523: add a DRAFT persona or job to the catalog (kind: persona | job) — personas.json / jobs.json, created when missing — so a Journey can link it now. Never approves (a person runs `persona|job approve` after review); an id the catalog already has is refused",
      )
      .requiredOption("--name <text>", "a persona: who they are (written as its role); a job: what the user wants to do (its motivation, \"I want to …\")")
      .option("--description <text>", "a persona: its description; a job: its goal")
      .option("--trigger <text>", "a job: when it comes up (\"When …\"); default: a placeholder to write before approving")
      .option("--outcome <text>", "a job: what doing it lets them do (\"so I can …\"); default: a placeholder to write before approving")
      .option("--dir <path>", DEPRECATED_PROJECT_DIR_HELP),
  )
    .option("--json", "emit a JSON envelope")
    .action(async function (this: Command, kind: string, id: string) {
      const { dir, project, journeysDir, json, name, description, trigger, outcome } = this.opts<{ dir?: string; project?: string; journeysDir?: string; json?: boolean; name: string; description?: string; trigger?: string; outcome?: string }>();
      if (kind !== "persona" && kind !== "job") {
        emitJson(program, fail("E_CATALOG_DRAFT_ARGS", `<kind> must be persona or job, got ${JSON.stringify(kind)}`));
        return;
      }
      if (kind === "persona" && (trigger !== undefined || outcome !== undefined)) {
        emitJson(program, fail("E_CATALOG_DRAFT_ARGS", "--trigger and --outcome are a job's story parts: a persona takes --name and --description"));
        return;
      }
      const layout = catalogLayout(program, deps, { dir, project, journeysDir });
      if (layout === null) return;
      try {
        const result = await writeCatalogDraft(layout.catalogDir, {
          kind,
          id,
          name,
          ...(description === undefined ? {} : { description }),
          ...(trigger === undefined ? {} : { trigger }),
          ...(outcome === undefined ? {} : { outcome }),
        });
        if (json) emitJson(program, ok(result));
        else {
          program.configureOutput().writeOut?.(
            `drafted ${kind} '${id}' in ${result.file} (status draft, content hash ${result.contentHash})\n  link it: ${result.next.link}\n  review it: ${result.next.review}\n  a person approves it: ${result.next.approve}\n`,
          );
        }
        process.exitCode = 0;
      } catch (err) {
        refuse(program, err, "E_CATALOG_DRAFT");
      }
    });

  withProjectFlags(
    catalog
      .command("analyze")
      .description(
        "#435: problems BETWEEN catalog items, grouped by INCOSE GtWR set characteristic — candidate pairs (paired by code: shared persona/terms, opposing writes, same role) classified by Jev (with --real) as compatible/duplicate/overlapping/conflicting/dependent, " +
          "completeness gaps, and update advice (stale approvals, Journeys whose last mutation proof fails). Read-only and advisory: it never changes the catalog and never gates",
      )
      .option("--dir <path>", DEPRECATED_PROJECT_DIR_HELP),
  )
    .option("--real", "#435: classify the candidate pairs with Jev (advisory; cached by content hash). Without a judgment key: the deterministic layer only")
    .option("--jev-provider <provider>", JEV_PROVIDER_FLAG_HELP, jevProviderArg)
    .option("--max-pairs <n>", `the most candidate pairs to judge (default ${ANALYZE_PAIR_CAP}); the rest are listed as overflow, never dropped`, positiveIntArg)
    .option("--markdown", "render the report as Markdown")
    .option("--json", "emit a JSON envelope (the schema-checked report)")
    .action(async function (this: Command) {
      const { dir, project, journeysDir, json, markdown, real, jevProvider, maxPairs } = this.opts<{ dir?: string; project?: string; journeysDir?: string; json?: boolean; markdown?: boolean; real?: boolean; jevProvider?: string; maxPairs?: number }>();
      if (json === true && markdown === true) {
        emitJson(program, fail("E_CATALOG_ANALYZE_ARGS", "--json and --markdown are exclusive: pick one rendering"));
        return;
      }
      const layout = catalogLayout(program, deps, { dir, project, journeysDir });
      if (layout === null) return;
      try {
        const catalogDir = layout.catalogDir;
        const loaded = await loadCatalog(catalogDir, layout.journeysDir);
        const jev = await jevSetupFor(deps, catalogDir, { real, jevProvider });
        const { report } = await analyzeCatalog(loaded, { jev, ...(maxPairs === undefined ? {} : { pairCap: maxPairs }) });
        if (json) emitJson(program, ok(report));
        else program.configureOutput().writeOut?.(renderCatalogAnalysis(report, markdown ? "markdown" : "text"));
        emitUsageLine(program, report.jev);
        // Advisory: the report's findings never change the exit code.
        process.exitCode = 0;
      } catch (err) {
        refuse(program, err, "E_CATALOG_ANALYZE");
      }
    });

  // #464: the Journeeze catalog bundle — written under --out; never uploads, never approves.
  withProjectFlags(
    catalog
      .command("export")
      .description(
        "#464: write the catalog (personas, jobs, Journeys with their approvals, links, checks, findings; no media) as a Journeeze catalog bundle (bundle.json) under --out. Never uploads (publish journeeze) and never approves",
      )
      .requiredOption("--format <format>", `the bundle format (${CATALOG_EXPORT_FORMATS.join(" | ")})`)
      .requiredOption("--out <dir>", "the directory bundle.json is written to (created if missing)")
      .option("--playbooks-out <file>", "write a local Junior companion beside the bundle directory")
      .option("--check <file>", "a `jevitate check` record (check.json) to include; repeatable (default: <project>/jevitate-check/check.json when it exists)", collectRepeatable, [])
      .option("--product-name <name>", "the bundle's product.name (default: the project's package.json name, else its folder name)")
      .option("--dir <path>", DEPRECATED_PROJECT_DIR_HELP),
  )
    .option("--json", "emit a JSON envelope")
    .action(async function (this: Command) {
      const { dir, project, journeysDir, json, format, out, check, productName, playbooksOut } = this.opts<{ dir?: string; project?: string; journeysDir?: string; json?: boolean; format: string; out: string; check: string[]; productName?: string; playbooksOut?: string }>();
      if (!(CATALOG_EXPORT_FORMATS as readonly string[]).includes(format)) {
        emitJson(program, fail("E_CATALOG_EXPORT_ARGS", `--format must be one of ${CATALOG_EXPORT_FORMATS.join(" | ")} (got ${JSON.stringify(format)})`));
        return;
      }
      if (out.trim() === "" || out.includes("\0")) {
        emitJson(program, fail("E_CATALOG_EXPORT_ARGS", "--out needs a directory path"));
        return;
      }
      if (check.some((f) => f.trim() === "" || f.includes("\0"))) {
        emitJson(program, fail("E_CATALOG_EXPORT_ARGS", "--check needs a check.json path"));
        return;
      }
      if (productName !== undefined && !isPlainProductName(productName)) {
        emitJson(program, fail("E_CATALOG_EXPORT_ARGS", "--product-name must be one plain line of 1-200 characters (no control characters, no e-mail address or other personal data)"));
        return;
      }
      const layout = catalogLayout(program, deps, { dir, project, journeysDir });
      if (layout === null) return;
      try {
        const result = await exportCatalogBundle({
          format: format as CatalogExportFormat,
          catalogDir: layout.catalogDir,
          journeysDir: layout.journeysDir,
          outDir: out,
          ...(playbooksOut === undefined ? {} : { playbooksOut }),
          ...(check.length === 0 ? {} : { checkFiles: check }),
          ...(productName === undefined ? {} : { productName }),
        });
        if (json) emitJson(program, ok(result));
        else program.configureOutput().writeOut?.(renderCatalogExport(result));
        process.exitCode = 0;
      } catch (err) {
        refuse(program, err, "E_CATALOG_EXPORT");
      }
    });

  // #464: `connect journeeze` — CLI ONLY (it handles the upload key: read from stdin without echo,
  // never from a flag or argument); there is no MCP tool for it (mcp-cli-parity.test.ts EXCLUDED).
  const connect = program.command("connect").description("#464: connect this project to a service it publishes to (stores the service's key in jevitate's secret store; a person at a terminal)");
  connect
    .command("journeeze")
    .description(
      `#464: connect this project to a Journeeze product: reads the product's upload key from stdin without echo (never a flag), checks it (whoami), asks you to confirm the product, and stores key + URL in jevitate's secret store. CLI only — never an MCP tool`,
    )
    .option("--url <url>", `the Journeeze base URL (default ${JOURNEEZE_DEFAULT_URL})`)
    .option("--json", "emit a JSON envelope (never contains the key)")
    .action(async function (this: Command) {
      const { json, url } = this.opts<{ json?: boolean; url?: string }>();
      const baseUrl = url ?? JOURNEEZE_DEFAULT_URL;
      let parsed: URL | undefined;
      try {
        parsed = new URL(baseUrl);
      } catch {
        parsed = undefined;
      }
      if (parsed === undefined || (parsed.protocol !== "https:" && parsed.protocol !== "http:") || parsed.username !== "" || parsed.password !== "" || parsed.search !== "") {
        emitJson(program, fail("E_CONNECT_ARGS", `--url must be an http(s) base URL with no credentials or query (got ${JSON.stringify(baseUrl)})`));
        return;
      }
      if (inMcpInvocation()) {
        // Belt and braces: no MCP tool maps here, but the key is never handled inside an MCP call.
        emitJson(program, fail("E_CONNECT_NEEDS_HUMAN", "connect journeeze is a person's act at their own terminal (it reads the upload key); it never runs over MCP"));
        return;
      }
      try {
        const result = await connectJourneeze({ baseUrl: parsed.origin + parsed.pathname.replace(/\/+$/, ""), projectDir: resolveCatalogDir(deps.catalogDir) }, deps.journeeze);
        if (json) emitJson(program, ok(result));
        else program.configureOutput().writeOut?.(`connected to Journeeze product '${result.product.name}' (key ${result.keyPrefix}…) at ${result.baseUrl}\n`);
        process.exitCode = 0;
      } catch (err) {
        refuse(program, err, "E_CONNECT");
      }
    });

  // #464: `publish journeeze` — export + upload with the key jevitate resolves itself (secret store
  // or JOURNEEZE_UPLOAD_KEY in CI). MCP `publish_to_journeeze` mirrors it and never sees the key.
  const publish = program.command("publish").description("#464: publish this project's catalog to a connected service");
  registerResistanceDelivery(publish, program);
  publish
    .command("journeeze")
    .description(
      "#464: export the catalog bundle and upload it to the connected Journeeze product (key from jevitate's secret store, or JOURNEEZE_UPLOAD_KEY in CI — never an argument), then wait for it to be imported or refused. Never approves",
    )
    .option("--dir <path>", DIR_HELP)
    .option("--product-name <name>", "the bundle's product.name (default: the connected Journeeze product's name)")
    .option("--dry-run", "export and validate the bundle and resolve the connection, but send nothing")
    .option("--json", "emit a JSON envelope (never contains the key)")
    .action(async function (this: Command) {
      const { dir, json, dryRun, productName } = this.opts<{ dir?: string; json?: boolean; dryRun?: boolean; productName?: string }>();
      try {
        const result = await publishToJourneeze(
          { catalogDir: resolveCatalogDir(deps.catalogDir, dir), journeysDir: catalogJourneysDir(dir, resolveJourneysDir(deps)), dryRun: dryRun === true, ...(productName === undefined ? {} : { productName }) },
          deps.journeeze,
        );
        if (json) emitJson(program, ok(result));
        else program.configureOutput().writeOut?.(renderPublishJourneeze(result));
        process.exitCode = result.status === "refused" ? EXIT_CODES.defects : 0;
      } catch (err) {
        refuse(program, err, "E_PUBLISH_JOURNEEZE");
      }
    });
}
