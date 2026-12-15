const drawing = document.querySelector(".structural-visual canvas");
const context = drawing.getContext("2d");
const phases = [
  { onset: .13, amplitude: .20, attack: 105, decay: 11, frequency: 82, phase: 1.5 },
  { onset: .28, amplitude: .49, attack: 110, decay: 8, frequency: 56, phase: .8 },
  { onset: .36, amplitude: .65, attack: 100, decay: 6, frequency: 38, phase: 2 },
  { onset: .48, amplitude: .41, attack: 80, decay: 5, frequency: 29, phase: 1 }
];

function draw() {
  const box = drawing.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  drawing.width = Math.round(box.width * scale);
  drawing.height = Math.round(box.height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const mid = box.height * .58;
  const start = Math.round(box.width * .15);
  const span = box.width - start - 10;
  if (span < 1) return;
  context.strokeStyle = "#d5f1a6";
  context.lineWidth = 1.2;
  context.beginPath();
  const samples = Math.ceil(span * Math.max(2, scale));
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const signal = phases.reduce((total, phase) => {
      const dt = t - phase.onset;
      if (dt < 0) return total;
      const envelope = (1 - Math.exp(-phase.attack * dt)) * Math.exp(-phase.decay * dt);
      const angle = 2 * Math.PI * phase.frequency * dt;
      const oscillation = .62 * Math.sin(angle + phase.phase)
        + .28 * Math.sin(1.37 * angle + 1.3)
        + .19 * Math.sin(2.07 * angle + .2);
      return total + phase.amplitude * envelope * oscillation;
    }, 0);
    const x = start + span * t;
    const y = mid - box.height * .47 * signal;
    if (i === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();

}
new ResizeObserver(draw).observe(drawing);
draw();
const panel = drawing.closest(".structural-visual");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      panel.classList.remove("is-visible");
    } else if (entry.intersectionRatio >= .35) {
      panel.classList.add("is-visible");
    }
  }, { threshold: [0, .35] });
  observer.observe(panel);
} else {
  panel.classList.add("is-visible");
}
