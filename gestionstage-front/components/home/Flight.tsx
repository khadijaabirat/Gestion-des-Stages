/** A folded note tracing the coastline. The paper and its shadow turn on separate planes. */
export function Flight() {
  return <div className="flight" aria-hidden="true">
    <svg viewBox="0 0 260 140" fill="none">
      <path d="M2 134C76 129 130 53 96 51C65 49 89 140 204 38"
        stroke="#0a685c" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="5 7" opacity=".7"/>
    </svg>
    <div className="fold">
      <svg viewBox="0 0 72 58" fill="none">
        <path d="M1 14 71 1 39 57 29 34Z" fill="#f77534"/>
        <path d="M1 14 71 1 24 29Z" fill="#ff995b"/>
        <path d="M24 29 71 1 31 35 22 48Z" fill="#ac4120"/>
        <path d="M31 35 22 48 36 45Z" fill="#d35727"/>
        <path d="M1 14 71 1 24 29Z" stroke="#ffe4bc" strokeLinejoin="round"/>
      </svg>
    </div>
  </div>;
}
