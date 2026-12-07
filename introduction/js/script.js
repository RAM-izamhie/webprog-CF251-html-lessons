document.addEventListener("DOMContentLoaded", () => {
  const glitterLayer = document.getElementById("glitter-layer");
  if (!glitterLayer) return;

  const SPARKLE_COUNT = 36;

  function createSparkle({ xPercent, yPercent, sizePx, durationSec, delaySec }) {
    const sparkle = document.createElement("span");
    sparkle.className = "sparkle";
    sparkle.style.left = `${xPercent}%`;
    sparkle.style.top = `${yPercent}%`;
    sparkle.style.width = `${sizePx}px`;
    sparkle.style.height = `${sizePx}px`;
    sparkle.style.setProperty("--dur", `${durationSec}s`);
    sparkle.style.animationDelay = `${delaySec}s`;
    return sparkle;
  }

  for (let i = 0; i < SPARKLE_COUNT; i++) {
    glitterLayer.appendChild(
      createSparkle({
        xPercent: Math.random() * 100,
        yPercent: Math.random() * 100,
        sizePx: 4 + Math.random() * 7,
        durationSec: 2.2 + Math.random() * 3.2,
        delaySec: Math.random() * 3
      })
    );
  }

  document.addEventListener("click", (event) => {
    const burstCount = 6;
    const xPercent = (event.clientX / window.innerWidth) * 100;
    const yPercent = (event.clientY / window.innerHeight) * 100;

    for (let i = 0; i < burstCount; i++) {
      const offsetX = (Math.random() - 0.5) * 4;
      const offsetY = (Math.random() - 0.5) * 4;
      const burstSparkle = createSparkle({
        xPercent: Math.min(98, Math.max(2, xPercent + offsetX)),
        yPercent: Math.min(98, Math.max(2, yPercent + offsetY)),
        sizePx: 5 + Math.random() * 6,
        durationSec: 1.4 + Math.random() * 1.2,
        delaySec: 0
      });

      glitterLayer.appendChild(burstSparkle);
      setTimeout(() => burstSparkle.remove(), 2200);
    }
  });
});