import covers from "../src/plates.json";
import images from "../src/photos.json";
export const photo = (id: string) => images[id as keyof typeof images];
export function storyCover(id: string) {
  if (covers.includes(id)) return "/plates/" + id + ".svg";
  if (photo(id)) return photo(id).src;
  if (
    [
      "sleep-cars",
      "red-thread",
      "negative-six",
      "night-tram",
      "whale-road",
      "bell-diver",
      "blue-hour",
      "salt-choir",
      "ash-library",
    ].includes(id)
  )
    return "/prints/" + id + ".svg";
  if (id === "apollo-13") return "/art/apollo.svg";
  if (["yanki", "fener", "bahce"].includes(id)) return "/art/" + id + ".webp";
  return "/art/" + id + ".svg";
}
