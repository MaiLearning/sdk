#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import * as esbuild from "esbuild";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATE_DIR = path.join(__dirname, "template");

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  switch (command) {
    case "create":
      const name = args[1];
      if (!name) {
        console.error("Usage: mai create <plugin-name>");
        process.exit(1);
      }
      createPlugin(name);
      break;

    case "build":
      await buildPlugin();
      break;

    case "dev":
      await devPlugin();
      break;

    default:
      console.log(`
Mai Plugin SDK — CLI

  Usage:
    mai create <plugin-name>    Create a new plugin project
    mai build                   Build the current plugin (esbuild --bundle)
    mai dev                     Watch mode — rebuild on changes

  Examples:
    mai create my-plugin
    cd my-plugin && mai build
    cd my-plugin && mai dev
`);
  }
}

// ── create ──────────────────────────────────────────────

function createPlugin(name) {
  const targetDir = path.resolve(process.cwd(), name);

  if (fs.existsSync(targetDir)) {
    console.error(`Error: Directory "${name}" already exists.`);
    process.exit(1);
  }

  const pluginId = name;
  const pluginName = name;
  const className = toPascalCase(name);

  console.log(`Creating plugin "${pluginName}"...`);

  copyTemplate(TEMPLATE_DIR, targetDir, (content) =>
    content
      .replaceAll("{{pluginId}}", pluginId)
      .replaceAll("{{pluginName}}", pluginName)
      .replaceAll("{{className}}", className),
  );

  console.log("Installing dependencies...");
  try {
    execSync("yarn install", { cwd: targetDir, stdio: "inherit" });
  } catch {
    try {
      execSync("npm install", { cwd: targetDir, stdio: "inherit" });
    } catch {
      console.warn("Warning: could not install dependencies automatically.");
    }
  }

  console.log(`
Done! Plugin "${pluginName}" created at ${targetDir}

  Next steps:
    cd ${name}
    yarn build    # Build the plugin (esbuild --bundle)
    yarn dev      # Watch mode
`);
}

// ── build ───────────────────────────────────────────────

async function buildPlugin() {
  const root = process.cwd();
  const entry = path.join(root, "src/index.tsx");

  if (!fs.existsSync(entry)) {
    console.error("Error: src/index.tsx not found. Run mai create first.");
    process.exit(1);
  }

  fs.mkdirSync(path.join(root, "dist"), { recursive: true });

  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    outfile: path.join(root, "dist/index.js"),
    format: "esm",
    jsx: "transform",
    jsxFactory: "React.createElement",
    jsxFragment: "React.Fragment",
    sourcemap: true,
    minify: true,
    logLevel: "info",
  });

  const size = fs.statSync(path.join(root, "dist/index.js")).size;
  console.log(`\nDone: dist/index.js (${(size / 1024).toFixed(1)} KB)`);
}

// ── dev (watch) ─────────────────────────────────────────

async function devPlugin() {
  const root = process.cwd();
  const entry = path.join(root, "src/index.tsx");

  if (!fs.existsSync(entry)) {
    console.error("Error: src/index.tsx not found. Run mai create first.");
    process.exit(1);
  }

  fs.mkdirSync(path.join(root, "dist"), { recursive: true });

  const ctx = await esbuild.context({
    entryPoints: [entry],
    bundle: true,
    outfile: path.join(root, "dist/index.js"),
    format: "esm",
    jsx: "transform",
    jsxFactory: "React.createElement",
    jsxFragment: "React.Fragment",
    sourcemap: true,
    minify: false,
    logLevel: "info",
  });

  await ctx.watch();
  console.log("Watching for changes... (Ctrl+C to stop)");
}

// ── helpers ─────────────────────────────────────────────

function copyTemplate(src, dest, transform) {
  fs.mkdirSync(dest, { recursive: true });

  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyTemplate(srcPath, destPath, transform);
    } else {
      let content = fs.readFileSync(srcPath, "utf-8");
      if (transform) {
        content = transform(content);
      }
      fs.writeFileSync(destPath, content, "utf-8");
    }
  }
}

function toPascalCase(str) {
  return str
    .split(/[-_./]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

main();
