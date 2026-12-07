#!/usr/bin/env node
// Manage the demos on the site. Plain Node (18+), no dependencies.
//
//   node scripts/demos.mjs list
//   node scripts/demos.mjs add <file.html> <slug> "<Title>" [--episode 5] [--blurb "..."] [--tags "A,B,C"] [--accent "#22d3ee"] [--video URL]
//   node scripts/demos.mjs sync            re-copy every demo from its source file (after you edit a studio HTML)
//   node scripts/demos.mjs disable <slug>  hide a demo: off the home page and the live site; its copy moves to _disabled/<slug>
//   node scripts/demos.mjs enable <slug>   bring a disabled demo back
//   node scripts/demos.mjs remove <slug>
//
// Source paths are relative to the parent folder (Youtube RT DEV), where the studio HTML files live.
// Each demo is copied to <slug>/index.html, so it is served at https://<your-site>/<slug>.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROJECT = path.resolve(SITE, "..");
const MANIFEST = path.join(SITE, "demos.js");
const VERCEL = path.join(SITE, "vercel.json");
const RESERVED = new Set(["assets", "scripts", "index", "404", "demos", "api", "node_modules"]);

function readManifest() {
  const src = fs.readFileSync(MANIFEST, "utf8");
  const m = src.match(/\/\* DEMOS:START \*\/([\s\S]*?)\/\* DEMOS:END \*\//);
  if (!m) throw new Error("demos.js is missing the DEMOS:START / DEMOS:END markers");
  return { src, demos: JSON.parse(m[1]) };
}

function writeManifest(src, demos) {
  const body = JSON.stringify(demos, null, 2);
  fs.writeFileSync(MANIFEST, src.replace(/\/\* DEMOS:START \*\/[\s\S]*?\/\* DEMOS:END \*\//, `/* DEMOS:START */ ${body} /* DEMOS:END */`));
}

function syncEpisodeRedirects(demos) {
  // Keeps /ep<N> short links pointing at each numbered episode.
  const cfg = JSON.parse(fs.readFileSync(VERCEL, "utf8"));
  const others = (cfg.redirects || []).filter((r) => !/^\/ep\d+$/.test(r.source));
  const eps = demos.filter((d) => isOn(d) && Number.isInteger(d.episode)).sort((a, b) => a.episode - b.episode)
    .map((d) => ({ source: `/ep${d.episode}`, destination: `/${d.slug}`, permanent: false }));
  cfg.redirects = [...eps, ...others];
  fs.writeFileSync(VERCEL, JSON.stringify(cfg, null, 2) + "\n");
}

const DISABLED = path.join(SITE, "_disabled");
const isOn = (d) => d.enabled !== false;

function copyDemo(d) {
  const from = path.resolve(PROJECT, d.source);
  if (!fs.existsSync(from)) throw new Error(`Source not found: ${from}`);
  const dir = path.join(SITE, d.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(from, path.join(dir, "index.html"));
  console.log(`  ${d.source} -> ${d.slug}/index.html`);
}

function flags(args) {
  const out = {}; const rest = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) out[args[i].slice(2)] = args[++i]; else rest.push(args[i]);
  }
  return { out, rest };
}

const [cmd, ...args] = process.argv.slice(2);
const { src, demos } = readManifest();

if (cmd === "list" || !cmd) {
  for (const d of demos) console.log(`${d.episode != null ? "ep" + d.episode : "bonus"}\t/${d.slug}\t${d.title}\t<- ${d.source}${isOn(d) ? "" : "\t(DISABLED)"}`);
} else if (cmd === "add") {
  const { out, rest } = flags(args);
  const [file, slug, title] = rest;
  if (!file || !slug || !title) throw new Error('Usage: add <file.html> <slug> "<Title>" [--episode N] [--blurb ...] [--tags "A,B"]');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || RESERVED.has(slug) || /^ep\d+$/.test(slug))
    throw new Error(`Slug "${slug}" must be lowercase words joined by dashes, and not a reserved name`);
  const source = path.relative(PROJECT, path.resolve(process.cwd(), file)).split(path.sep).join("/");
  const entry = {
    slug, episode: out.episode ? Number(out.episode) : null, title,
    blurb: out.blurb || "", tags: out.tags ? out.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
    accent: out.accent || "#22d3ee", source, video: out.video || "",
  };
  const i = demos.findIndex((d) => d.slug === slug);
  if (i >= 0) demos[i] = { ...demos[i], ...Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== "" && v !== null && !(Array.isArray(v) && !v.length))) };
  else demos.push(entry);
  copyDemo(i >= 0 ? demos[i] : entry);
  writeManifest(src, demos);
  syncEpisodeRedirects(demos);
  console.log(`${i >= 0 ? "Updated" : "Added"} /${slug}`);
} else if (cmd === "sync") {
  const on = demos.filter(isOn);
  on.forEach(copyDemo);
  syncEpisodeRedirects(demos);
  console.log(`Synced ${on.length} demos` + (on.length < demos.length ? ` (${demos.length - on.length} disabled, skipped)` : ""));
} else if (cmd === "disable" || cmd === "enable") {
  const slug = args[0];
  const d = demos.find((x) => x.slug === slug);
  if (!d) throw new Error(`No demo with slug ${slug}`);
  const live = path.join(SITE, slug), parked = path.join(DISABLED, slug);
  if (cmd === "disable") {
    d.enabled = false;
    if (fs.existsSync(live)) {
      fs.mkdirSync(DISABLED, { recursive: true });
      if (fs.existsSync(parked)) fs.rmSync(parked, { recursive: true, force: true });
      fs.renameSync(live, parked);
    }
  } else {
    delete d.enabled;
    if (fs.existsSync(parked) && !fs.existsSync(live)) fs.renameSync(parked, live);
    else copyDemo(d);
  }
  writeManifest(src, demos);
  syncEpisodeRedirects(demos);
  console.log(`${cmd === "disable" ? "Disabled" : "Enabled"} /${slug}. Commit and push to update the live site.`);
} else if (cmd === "remove") {
  const slug = args[0];
  const left = demos.filter((d) => d.slug !== slug);
  if (left.length === demos.length) throw new Error(`No demo with slug ${slug}`);
  fs.rmSync(path.join(SITE, slug), { recursive: true, force: true });
  writeManifest(src, left);
  syncEpisodeRedirects(left);
  console.log(`Removed /${slug}`);
} else {
  console.log("Commands: list | add | sync | remove");
}
