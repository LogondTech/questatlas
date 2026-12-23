import stories from "../../public/catalog.json";
import { api } from "../../src/api.js";

export function onRequest({ request }) {
  return api(request.method, new URL(request.url), stories);
}
