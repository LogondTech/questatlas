// German dates such as "Am 12. April" must stay together.
export function fragment(scene: string) {
  const sentences = scene.split(/(?<=[.!?؟])\s+/u);
  let line = sentences[0];
  for (
    let i = 1;
    i < sentences.length && (line.length < 12 || /\d\.$/.test(line));
    i++
  ) {
    line += " " + sentences[i];
  }
  return line;
}

export function sequence(id: string, count: number) {
  const order = Array.from({ length: count }, (_, index) => index);
  let seed = Array.from(id).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
  // Keep the exercise stable across languages and never show a solved order.
  for (let i = count - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (count > 1 && order.every((v, i) => v === i)) order.reverse();
  return order;
}
