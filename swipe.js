export const SWIPE_CONFIG = {
  windowMs: 400,
  minHorizontalPalmSizes: 1.5,
  maxVerticalToHorizontalRatio: 0.35,
  minSpeedPalmSizesPerSecond: 3.5,
  cooldownMs: 800
};

export const SWIPE_DIRECTION_INVERTED = false;

// Analyze recent mirrored palm-center samples without depending on the DOM.
export function detectSwipe(samples) {
  const emptyResult = { direction: null, horizontalMovement: 0 };
  if (!Array.isArray(samples) || samples.length < 2) return emptyResult;

  const latest = samples[samples.length - 1];
  const recentSamples = samples.filter((sample) =>
    sample.timestamp >= latest.timestamp - SWIPE_CONFIG.windowMs
  );
  if (recentSamples.length < 2) return emptyResult;

  const first = recentSamples[0];
  const elapsedMs = latest.timestamp - first.timestamp;
  const palmSize = (first.palmSize + latest.palmSize) / 2;
  if (elapsedMs <= 0 || palmSize <= 0) return emptyResult;

  const dx = latest.x - first.x;
  const dy = latest.y - first.y;
  const horizontalMovement = dx / palmSize;
  const isLongEnough =
    Math.abs(horizontalMovement) > SWIPE_CONFIG.minHorizontalPalmSizes;
  const isMostlyHorizontal =
    Math.abs(dy) <= Math.abs(dx) * SWIPE_CONFIG.maxVerticalToHorizontalRatio;
  const speedPalmSizesPerSecond =
    Math.abs(dx) / palmSize / (elapsedMs / 1000);
  const isFastEnough =
    speedPalmSizesPerSecond >= SWIPE_CONFIG.minSpeedPalmSizesPerSecond;

  let direction = null;
  if (isLongEnough && isMostlyHorizontal && isFastEnough) {
    const movedRight = dx > 0;
    direction = movedRight !== SWIPE_DIRECTION_INVERTED ? "right" : "left";
  }

  return { direction, horizontalMovement };
}
