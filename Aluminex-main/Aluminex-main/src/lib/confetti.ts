import confetti from "canvas-confetti";

export function fireCelebrationConfetti() {
  if (typeof window === "undefined") return;

  // Multi-stage emerald & warm gold confetti burst
  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
    zIndex: 9999,
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
      colors: ["#6E1E22", "#892C30", "#892C30", "#D97706", "#F59E0B", "#FBBF24"],
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });

  fire(0.2, {
    spread: 60,
  });

  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
}

export function fireCardBurst(xRatio = 0.5, yRatio = 0.5) {
  if (typeof window === "undefined") return;

  confetti({
    particleCount: 80,
    angle: 90,
    spread: 70,
    origin: { x: xRatio, y: yRatio },
    colors: ["#6E1E22", "#892C30", "#D97706", "#F59E0B", "#FDE68A"],
    zIndex: 9999,
  });
}
