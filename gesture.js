// Finger order: thumb, index, middle, ring, pinky.
export function getFingerStates(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 21) {
    return [false, false, false, false, false];
  }

  const [thumbTip, thumbJoint, indexMcp] = [
    landmarks[4],
    landmarks[3],
    landmarks[5]
  ];
  const thumbIsExtended =
    Math.hypot(thumbTip.x - indexMcp.x, thumbTip.y - indexMcp.y) >
    Math.hypot(thumbJoint.x - indexMcp.x, thumbJoint.y - indexMcp.y);

  return [
    thumbIsExtended,
    landmarks[8].y < landmarks[6].y,
    landmarks[12].y < landmarks[10].y,
    landmarks[16].y < landmarks[14].y,
    landmarks[20].y < landmarks[18].y
  ];
}

function distance(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

export function classifyGesture(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length !== 21 ||
      landmarks.some((landmark) => !landmark ||
        !Number.isFinite(landmark.x) || !Number.isFinite(landmark.y))) {
    return "unknown";
  }

  const palmSize = distance(landmarks[0], landmarks[9]);
  if (palmSize === 0) return "unknown";

  const [thumb, index, middle, ring, pinky] = getFingerStates(landmarks);
  const raisedCount = [thumb, index, middle, ring, pinky].filter(Boolean).length;
  const thumbTip = landmarks[4];
  const otherLandmarks = landmarks.filter((_, landmarkIndex) => landmarkIndex !== 4);
  const thumbAboveAll = otherLandmarks.every(({ y }) => thumbTip.y < y);
  const thumbBelowAll = otherLandmarks.every(({ y }) => thumbTip.y > y);

  if (middle && ring && pinky &&
      distance(thumbTip, landmarks[8]) / palmSize < 0.35) {
    return "ok";
  }
  if (raisedCount === 0) return "fist";
  if (raisedCount === 5) return "open_palm";
  if (thumb && !index && !middle && !ring && !pinky) {
    if (thumbAboveAll) return "thumbs_up";
    if (thumbBelowAll) return "thumbs_down";
  }
  if (!thumb && index && !middle && !ring && !pinky) return "pointing";
  if (!thumb && index && middle && !ring && !pinky) return "peace";
  if (thumb && !index && !middle && !ring && pinky) return "call_me";

  return "unknown";
}
