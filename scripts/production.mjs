// latest_deployment may refer to a preview. Check the deployment serving production.
export function verifyProduction(project, expected) {
  if (!/^[0-9a-f]{40}$/.test(expected)) throw new Error("Expected a full Git commit SHA.");
  const deployment = project.canonical_deployment;
  const metadata = deployment?.deployment_trigger?.metadata;
  if (deployment?.environment !== "production" || metadata?.branch !== "main" ||
      deployment.latest_stage?.name !== "deploy" || deployment.latest_stage.status !== "success") {
    throw new Error("No successful main deployment is serving production.");
  }
  if (metadata.commit_hash !== expected) {
    throw new Error("Production does not match origin/main at " + expected);
  }
}
