/** Completeness as a ring. The colour repeats the status text beside it, never replaces it. */
export default function Ring({ score, tone, size = 132 }: { score: number; tone: "good" | "warn" | "bad"; size?: number }) {
  const c = 2 * Math.PI * 52;
  return (
    <svg className={`ring ${tone}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Completeness ${score} out of 100`}>
      <circle cx="60" cy="60" r="52" />
      <circle cx="60" cy="60" r="52" className="arc" strokeDasharray={`${(c * score) / 100} ${c}`} transform="rotate(-90 60 60)" />
      <text x="60" y="62">{score}</text>
      <text x="60" y="81" className="of">of 100</text>
    </svg>
  );
}
export const toneOf = (score: number) => (score >= 75 ? "good" : score >= 60 ? "warn" : "bad") as "good" | "warn" | "bad";
