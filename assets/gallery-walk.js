document.documentElement.classList.add("walk-motion-enabled");

document.addEventListener("DOMContentLoaded", () => {
  const scenes = [...document.querySelectorAll(".work-scene")].map((scene) => ({
    image: scene.querySelector(".scene-art img"),
    caption: scene.querySelector(".scene-caption"),
    motion: scene.querySelector(".caption-motion"),
  }));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let pendingFrame = 0;

  function midpoint(element) {
    const bounds = element.getBoundingClientRect();
    return bounds.top + bounds.height / 2;
  }

  function updateCaptions() {
    pendingFrame = 0;
    if (reducedMotion.matches) return;

    const height = window.innerHeight;
    const revealLine = height / 2;
    const fadeLine = height * 0.18;
    const scroll = window.scrollY;
    const positions = scenes.map(({ image, caption }) => [midpoint(image), midpoint(caption)]);

    scenes.forEach(({ motion }, index) => {
      const [imageCenter, captionCenter] = positions[index];
      const wasVisible = motion.classList.contains("is-visible");
      // Give each boundary a little room before reversing an animation.
      const pastStart = scroll >= (wasVisible ? 8 : 20);
      const pastMiddle = imageCenter <= revealLine + (wasVisible ? 16 : 0);
      const beforeExit = captionCenter > fadeLine + (wasVisible ? 0 : 16);
      motion.classList.toggle("is-visible", pastStart && pastMiddle && beforeExit);
    });
  }

  function scheduleCaptions() {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(updateCaptions);
  }

  window.addEventListener("scroll", scheduleCaptions, { passive: true });
  window.addEventListener("resize", scheduleCaptions);
  window.addEventListener("load", scheduleCaptions);
  reducedMotion.addEventListener("change", scheduleCaptions);
  updateCaptions();
});
