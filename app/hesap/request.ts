export async function accountRequest<Result>(
  action: string,
  body?: object,
): Promise<Result> {
  const response = await fetch(
    "/api/account/" + action,
    body === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
  );
  const result = await response.json().catch(() => null);
  if (!response.ok || !result)
    throw new Error(result?.error || "Hesap hizmetine ulaşılamadı.");
  return result;
}
