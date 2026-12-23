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

export function sequence(id: string) {
  const permutations = [
    [1, 2, 0],
    [2, 0, 1],
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
  ];
  return permutations[
    Array.from(id).reduce((sum, c) => sum + c.charCodeAt(0), 0) %
      permutations.length
  ];
}
