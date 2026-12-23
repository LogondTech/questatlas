import images from "../src/photos.json";
export const photo = (id: string) => images[id as keyof typeof images];
export function storyCover(id: string) {
  if (photo(id)) return photo(id).src;
  if (id === "apollo-13") return "/art/apollo.svg";
  if (["yanki", "fener", "bahce"].includes(id)) return "/art/" + id + ".webp";
  return "/art/" + id + ".svg";
}
