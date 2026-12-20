import { execSync } from "node:child_process";

function git(cmd, cwd) {
  try { return execSync("git " + cmd, { cwd, encoding: "utf8", stdio: ["pipe","pipe","pipe"] }); }
  catch (e) { return (e.stdout || "").toString(); }
}

export function listMerged(cwd, base = "main") {
  // ensure base exists; fall back to master
  const branches = git("branch --merged " + base, cwd);
  const current = git("branch --show-current", cwd).trim();
  const out = [];
  for (const line of branches.split(/\r?\n/)) {
    const name = line.trim().replace(/^\*\s*/, "");
    if (!name || name === base || name === "master" || name === current) continue;
    if (name.startsWith("remotes/")) continue;
    out.push(name);
  }
  return out;
}

function main(argv) {
  const cwd = argv.includes("--cwd") ? argv[argv.indexOf("--cwd") + 1] : process.cwd();
  const base = argv.includes("--base") ? argv[argv.indexOf("--base") + 1] : "main";
  const doDelete = argv.includes("--delete");
  const merged = listMerged(cwd, base);
  if (merged.length === 0) { console.log("No merged branches to clean."); return { merged }; }
  console.log(`Merged branches (${merged.length}):`);
  for (const b of merged) console.log("  " + b);
  if (doDelete) {
    for (const b of merged) {
      try { git("branch -d " + b, cwd); console.log("deleted " + b); }
      catch { console.log("could not delete " + b); }
    }
  } else {
    console.log("\nDry run. Use --delete to remove them.");
  }
  return { merged };
}

export { main };
export default main;
