import test from "node:test";
import assert from "node:assert/strict";
import { verifyProduction } from "./scripts/production.mjs";

const sha = "a".repeat(40);
const live = {
  environment: "production",
  latest_stage: { name: "deploy", status: "success" },
  deployment_trigger: { metadata: { branch: "main", commit_hash: sha } },
};

test("Pages checks the deployment serving production even after a preview", () => {
  verifyProduction({ canonical_deployment: live, latest_deployment: { environment: "preview" } }, sha);
  assert.throws(() => verifyProduction({ latest_deployment: live }, sha), /No successful/);
  assert.throws(() => verifyProduction({ canonical_deployment: live }, "b".repeat(40)), /does not match/);
});

test("Pages rejects previews, other branches and unfinished or failed deployments", () => {
  for (const override of [
    { environment: "preview" },
    { deployment_trigger: { metadata: { branch: "dev", commit_hash: sha } } },
    { latest_stage: { name: "build", status: "success" } },
    { latest_stage: { name: "deploy", status: "failure" } },
  ]) {
    assert.throws(() => verifyProduction({ canonical_deployment: { ...live, ...override } }, sha), /No successful/);
  }
});
