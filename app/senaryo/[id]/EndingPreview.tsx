import type { Story } from "../../../src/story";
export default function EndingPreview({
  choices,
  heading,
}: {
  choices: Story["choices"];
  heading: string;
}) {
  return (
    <section className="outcomes">
      <h2>{heading}</h2>
      {choices.map((choice) => (
        <details key={choice.action} name="ending">
          <summary>{choice.action}</summary>
          <blockquote>{choice.ending}</blockquote>
        </details>
      ))}
    </section>
  );
}
