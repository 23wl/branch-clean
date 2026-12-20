import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { listMerged } from "../src/index.js";

function git(cmd, cwd) { execSync("git " + cmd, { cwd, stdio: "ignore" }); }

test("listMerged finds merged branches", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bc-"));
  git("init -b main", dir);
  git('config user.email "t@t.com"', dir);
  git('config user.name "t"', dir);
  fs.writeFileSync(path.join(dir, "a.txt"), "x");
  git("add -A", dir);
  git('commit -m init', dir);
  git("checkout -b feature", dir);
  fs.writeFileSync(path.join(dir, "b.txt"), "y");
  git("add -A", dir);
  git('commit -m feat', dir);
  git("checkout main", dir);
  git("merge feature", dir);
  const r = listMerged(dir, "main");
  assert.deepEqual(r, ["feature"]);
});

test("listMerged empty when none", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bc-"));
  git("init -b main", dir);
  git('config user.email "t@t.com"', dir);
  git('config user.name "t"', dir);
  fs.writeFileSync(path.join(dir, "a.txt"), "x");
  git("add -A", dir);
  git('commit -m init', dir);
  const r = listMerged(dir, "main");
  assert.deepEqual(r, []);
});
