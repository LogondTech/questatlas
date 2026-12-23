const account = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token) {
  throw new Error("Check CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.");
}

const name = "questatlas";
const endpoint = `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects`;
const headers = {
  Authorization: "Bearer " + token,
  "Content-Type": "application/json",
};

async function projectRequest(create = false) {
  const response = await fetch(create ? endpoint : endpoint + "/" + name, {
    method: create ? "POST" : "GET",
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    body: create ? JSON.stringify({ name, production_branch: "main" }) : undefined,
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
if (project.name !== name || project.production_branch !== "main") {
  throw new Error("Expected the questatlas Pages project with main as its production branch.");
}
if (project.subdomain !== "questatlas.pages.dev") {
  throw new Error("Cloudflare assigned a different pages.dev address. Deployment stopped.");
}
if (project.source?.config) {
  const { owner, repo_name } = project.source.config;
  if (owner?.toLowerCase() !== "logondtech" || repo_name !== name) {
    throw new Error("The existing Pages project is connected to a different repository.");
  }
}
console.log("Confirmed production target https://questatlas.pages.dev");
