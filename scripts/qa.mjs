#!/usr/bin/env node
/**
 * T5: One-command automated quality gate (`npm run qa`).
 * Verifies static build, orphan assets, schema/data integrity, compliance locks,
 * 404 root-safe links, JSON-LD SEO injection, and locked 3D book craft constants.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { warnOrphanAssets } from "./check-assets.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const siteDir = path.join(root, "site");
const distDir = path.join(root, "dist");
const docsDir = path.join(root, "docs");
const checkDocs = process.argv.includes("--check-docs");

const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const badge = ok ? "PASS" : "FAIL";
  console.log(`[${badge}] ${name} — ${detail}`);
}

async function listFiles(dir, rel = "") {
  const out = [];
  for (const entry of await readdir(path.join(dir, rel), { withFileTypes: true })) {
    const next = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...await listFiles(dir, next));
    else if (entry.isFile()) out.push(next);
  }
  return out;
}

async function main() {
  // 1. Fresh clean static build
  try {
    execFileSync(process.execPath, [path.join(__dirname, "build.mjs")], { cwd: root, stdio: "pipe" });
    record("Build", true, "dist/ rebuilt cleanly");
  } catch (err) {
    record("Build", false, err.stderr?.toString() || err.message);
  }

  // 2. Orphan asset audit (capture console.warn)
  const orphanWarnings = [];
  const origWarn = console.warn;
  console.warn = (...args) => orphanWarnings.push(args.join(" "));
  try {
    await warnOrphanAssets(siteDir);
  } finally {
    console.warn = origWarn;
  }
  record("Orphan assets", orphanWarnings.length === 0,
    orphanWarnings.length === 0 ? "0 unreferenced assets in site/assets/" : orphanWarnings.join(" | "));

  // 3. Single-source portfolio.config.json & data files
  const dataFiles = [
    "portfolio.config.json",
    "project-network.json",
    "platform-tree.json",
    "growth.json",
    "updates.json",
    "milestones.json"
  ];
  let jsonOk = true;
  const jsonIssues = [];
  let config = null;
  for (const file of dataFiles) {
    const fp = path.join(siteDir, "data", file);
    if (!existsSync(fp)) { jsonOk = false; jsonIssues.push(`missing ${file}`); continue; }
    try {
      const parsed = JSON.parse(await readFile(fp, "utf8"));
      if (file === "portfolio.config.json") config = parsed;
    } catch (e) {
      jsonOk = false;
      jsonIssues.push(`invalid JSON in ${file}: ${e.message}`);
    }
  }
  if (config) {
    if (!config.site?.brandName || !Array.isArray(config.chapters) || config.chapters.length < 6) {
      jsonOk = false;
      jsonIssues.push("portfolio.config.json missing brandName or 6 chapters (0..5)");
    }
    if (config.site?.icp_number) {
      jsonOk = false;
      jsonIssues.push("icp_number must remain empty");
    }
  }
  record("Data schemas", jsonOk, jsonOk ? `${dataFiles.length} JSON files valid` : jsonIssues.join("; "));

  // 4. Compliance & brand locks across dist/
  const distFiles = await listFiles(distDir);
  const textFiles = distFiles.filter(f => /\.(?:html|js|css|json|xml|txt|webmanifest)$/i.test(f));
  const forbiddenHits = [];
  for (const file of textFiles) {
    const body = await readFile(path.join(distDir, file), "utf8");
    if (/jjhbuilds\.com/i.test(body)) forbiddenHits.push(`${file} references jjhbuilds.com`);
    if (/icp_number["']?\s*:\s*["'][^"']+["']/i.test(body)) forbiddenHits.push(`${file} has non-empty icp_number`);
  }
  record("Brand & compliance locks", forbiddenHits.length === 0,
    forbiddenHits.length === 0 ? `0 forbidden domain/ICP hits across ${textFiles.length} built files` : forbiddenHits.join("; "));

  // 5. All HTML pages: JSON-LD, command palette, 404 root-safe links, internal link/anchor & sitemap parity
  const distFileSet = new Set(distFiles);
  const htmlFiles = distFiles.filter(f => f.endsWith(".html"));
  const htmlIssues = [];
  const htmlBodies = new Map();
  const idIndex = new Map();
  for (const file of htmlFiles) {
    const body = await readFile(path.join(distDir, file), "utf8");
    htmlBodies.set(file, body);
    if (!body.includes('type="application/ld+json"')) htmlIssues.push(`${file} missing JSON-LD`);
    if (!body.includes("data-cmdk-search")) htmlIssues.push(`${file} missing searchable cmdk`);
    if (file === "404.html") {
      if (/href="(?!https?:|\/|#|mailto:)[^"]*assets\//i.test(body)) {
        htmlIssues.push("404.html has relative assets/ link");
      }
    }
    const ids = new Map();
    for (const match of body.matchAll(/\bid="([^"]+)"/g)) {
      ids.set(match[1], (ids.get(match[1]) || 0) + 1);
    }
    idIndex.set(file, ids);
    for (const [id, count] of ids.entries()) {
      if (count > 1) htmlIssues.push(`${file} duplicate id="${id}" (${count}x)`);
    }
  }
  for (const file of htmlFiles) {
    const body = htmlBodies.get(file);
    for (const match of body.matchAll(/\b(href|src|poster|data-href|data-fallback-href|data-shadow-img)="([^"]+)"/g)) {
      const [, attr, raw] = match;
      if (!raw || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
      const [pathPart, hash] = raw.split("#");
      const cleanPath = pathPart.split("?")[0];
      let targetFile = file;
      if (cleanPath) {
        targetFile = cleanPath.startsWith("/")
          ? (cleanPath.slice(1) || "index.html")
          : path.posix.normalize(path.posix.join(path.posix.dirname(file), cleanPath));
        if (targetFile.endsWith("/")) targetFile += "index.html";
      }
      if (!distFileSet.has(targetFile)) {
        htmlIssues.push(`${file} broken ${attr}="${raw}" (-> ${targetFile})`);
      } else if (hash && targetFile.endsWith(".html") && !idIndex.get(targetFile)?.has(hash)) {
        htmlIssues.push(`${file} broken anchor ${attr}="${raw}" (#${hash} not in ${targetFile})`);
      }
    }
  }
  if (distFileSet.has("sitemap.xml")) {
    const sitemap = await readFile(path.join(distDir, "sitemap.xml"), "utf8");
    const sitemapPages = new Set(
      [...sitemap.matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)].map(m => m[1] || "index.html")
    );
    for (const file of htmlFiles) {
      if (file !== "404.html" && !sitemapPages.has(file)) {
        htmlIssues.push(`sitemap.xml missing ${file}`);
      }
    }
    for (const entry of sitemapPages) {
      if (!distFileSet.has(entry)) htmlIssues.push(`sitemap.xml references missing ${entry}`);
    }
  }
  record("HTML pages & SEO", htmlIssues.length === 0,
    htmlIssues.length === 0 ? `${htmlFiles.length} HTML pages verified (JSON-LD, cmdk, links/anchors, sitemap, 404 root paths)` : htmlIssues.join("; "));

  // 6. Locked 3D book craft invariants
  const physicsSrc = await readFile(path.join(siteDir, "assets", "js", "book-physics.js"), "utf8");
  const coreSrc = await readFile(path.join(siteDir, "assets", "js", "book-core.js"), "utf8");
  const shadersSrc = await readFile(path.join(siteDir, "assets", "js", "book-shaders.js"), "utf8");
  const lockChecks = [
    ["WINDOW_WIDTH = 1.55", /WINDOW_WIDTH\s*=\s*1\.55/.test(physicsSrc)],
    ["ARCHIVE_REGISTER_DEPTH = .038", /ARCHIVE_REGISTER_DEPTH\s*=\s*\.038/.test(physicsSrc)],
    ["COVER_INK_BANDS = 72", /COVER_INK_BANDS\s*=\s*72/.test(coreSrc)],
    ["segsX = 160", /segsX\s*=\s*160/.test(coreSrc)],
    ["closedFov 28.9 & near 0.08", /closedFov\s*=.*28\.9/.test(coreSrc) && /0\.08,\s*60/.test(coreSrc)],
    ["lamp base (-4.59, deskY, -2.17)", /-4\.59,\s*deskY,\s*-2\.17/.test(shadersSrc)]
  ];
  const brokenLocks = lockChecks.filter(([, ok]) => !ok).map(([label]) => label);
  record("3D craft invariants", brokenLocks.length === 0,
    brokenLocks.length === 0 ? "all 6 locked geometry/camera constants intact" : `broken: ${brokenLocks.join(", ")}`);

  // 7. Optional docs/ bidirectional & SHA-256 content parity check (after prepare:pages)
  if (checkDocs) {
    const docsFiles = await listFiles(docsDir);
    const docsSet = new Set(docsFiles);
    const distSet = new Set(distFiles);
    const missingInDocs = [...distSet].filter(f => !docsSet.has(f));
    const extraInDocs = docsFiles.filter(f => f !== ".nojekyll" && !distSet.has(f));
    const driftedInDocs = [];
    for (const file of distSet) {
      if (!docsSet.has(file)) continue;
      const [a, b] = await Promise.all([
        readFile(path.join(distDir, file)),
        readFile(path.join(docsDir, file))
      ]);
      const hashA = createHash("sha256").update(a).digest("hex");
      const hashB = createHash("sha256").update(b).digest("hex");
      if (hashA !== hashB) driftedInDocs.push(file);
    }
    const syncProblems = [];
    if (missingInDocs.length) syncProblems.push(`missing in docs/: ${missingInDocs.join(", ")}`);
    if (extraInDocs.length) syncProblems.push(`stale in docs/: ${extraInDocs.join(", ")}`);
    if (driftedInDocs.length) syncProblems.push(`content drift: ${driftedInDocs.join(", ")}`);
    record("docs/ sync parity", syncProblems.length === 0,
      syncProblems.length === 0 ? `${distSet.size} built files byte-identical in docs/` : syncProblems.join(" | "));
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\nQA Summary: ${results.length - failed.length}/${results.length} passed.`);
  if (failed.length) process.exitCode = 1;
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
