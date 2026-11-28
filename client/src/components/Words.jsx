// Splits text into masked words so GSAP can slide them up (target: ".word-in")
export default function Words({ text }) {
  return text.split(' ').map((w, i) => (
    <span key={i}>
      <span className="word-mask"><span className="word-in">{w}</span></span>{' '}
    </span>
  ));
}
