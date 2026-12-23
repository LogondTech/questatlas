// One-time setup. Cloudflare builds future pushes without a CI runner.
const account = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token) {
  throw new Error("Check CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.");
}

const name = "questatlas";
const owner = "LogondTech";
const host = "questatlas.pages.dev";
const endpoint = `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects`;
const settings = {
  name,
  production_branch: "main",
  build_config: { build_command: "npm run check", destination_dir: "out" },
  source: {
    type: "github",
    config: {
      owner,
      owner_id: "196957698",
      repo_name: name,
      repo_id: "1507905532",
      production_branch: "main",
      deployments_enabled: true,
      production_deployments_enabled: true,
      preview_deployment_setting: "none",
    },
  },
};

async function projectRequest(create = false) {
  const response = await fetch(create ? endpoint : endpoint + "/" + name, {
    method: create ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    body: create ? JSON.stringify(settings) : undefined,
  });
  const payload = await response.json();
  const code = payload.errors?.[0]?.code;
  if (!create && code === 8000007) return null;
  if (!response.ok || !payload.success || !payload.result) {
    throw new Error(`Cloudflare Pages API failed (HTTP ${response.status}, code ${code ?? "unknown"}).`);
  }
  return payload.result;
}

const project = (await projectRequest()) ?? (await projectRequest(true));
if (project.name !== name || project.subdomain !== host) {
  throw new Error("Cloudflare assigned a different pages.dev address. Check the project in Pages.");
}
const source = project.source?.config;
if (project.source?.type !== "github" ||
    source?.owner?.toLowerCase() !== owner.toLowerCase() ||
    source.repo_name !== name) {
  throw new Error("Check the GitHub connection for the existing questatlas Pages project.");
}
if (project.production_branch !== "main" ||
    !source.deployments_enabled || !source.production_deployments_enabled ||
    project.build_config?.build_command !== settings.build_config.build_command ||
    project.build_config?.destination_dir !== "out") {
  throw new Error("Check the production branch, automatic deployment and build settings on Pages.");
}
console.log("Confirmed Cloudflare Pages Git integration for LogondTech/questatlas main.");
