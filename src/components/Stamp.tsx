export default function Stamp({ text, score }: { text: string; score: number }) {
  return (
    <p className={`stamp ${text.startsWith("Return") ? "back" : "ok"}`}>
      <span className="stamp-text">{text}</span>
      <span className="stamp-score">{score} of 100 for completeness</span>
    </p>
  );
}
