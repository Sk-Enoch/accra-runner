// player.js - the runner character.
// For now it is built from simple shapes (a stand-in). Later we replace it with your Blender model.
import { mkBox, mkBall, group, GOLD, SKIN } from './props.js';

const GREEN = 0x006b3f, HAIR = 0x111111, WHITE = 0xffffff;

// A limb (arm or leg) is a group whose origin is the JOINT (hip or shoulder).
// Turning the group swings the whole limb around that joint, like a real arm or leg.
function limb(x, y, parts) {
  const g = group(...parts);
  g.position.set(x, y, 0);
  return g;
}

export function makePlayer() {
  // The body, head, hair and face. The character faces -Z (down the road, away from the camera).
  const body = group(
    mkBox(0.42, 0.48, 0.24, GOLD, 0, 1.28, 0),            // gold shirt
    mkBox(0.38, 0.2, 0.24, GREEN, 0, 1.0, 0),             // green shorts
    mkBall(0.16, SKIN, 0, 1.68, 0),                       // head
    mkBox(0.34, 0.1, 0.34, HAIR, 0, 1.84, 0),             // hair
    mkBox(0.05, 0.05, 0.03, WHITE, -0.06, 1.7, -0.15),    // left eye
    mkBox(0.05, 0.05, 0.03, WHITE, 0.06, 1.7, -0.15),     // right eye
    mkBox(0.05, 0.06, 0.05, SKIN, 0, 1.65, -0.17)         // nose
  );

  // Legs hang from the hips (y = 0.95). Each has skin, green shorts and a white shoe.
  const legs = [-1, 1].map(s => limb(s * 0.11, 0.95, [
    mkBox(0.14, 0.93, 0.14, SKIN, 0, -0.47, 0),
    mkBox(0.16, 0.3, 0.16, GREEN, 0, -0.15, 0),
    mkBox(0.15, 0.08, 0.28, WHITE, 0, -0.9, -0.06)
  ]));

  // Arms hang from the shoulders (y = 1.42). Each has skin and a gold sleeve.
  const arms = [-1, 1].map(s => limb(s * 0.27, 1.42, [
    mkBox(0.09, 0.55, 0.09, SKIN, 0, -0.3, 0),
    mkBox(0.12, 0.24, 0.12, GOLD, 0, -0.12, 0)
  ]));

  const root = group(body, ...legs, ...arms);
  return { root, legs, arms };
}

// Swing the legs and arms like a run cycle. t = time in seconds, speed = how fast the road moves.
export function animateRun(p, t, speed) {
  const r = (8 + speed * 0.25) * t;                       // faster road = faster legs
  p.root.rotation.x = 0;                                  // stand upright (the slide tilts the body)
  const s = Math.sin(r);
  p.legs[0].rotation.x = s * 0.9;                         // left leg swings forward as...
  p.legs[1].rotation.x = -s * 0.9;                        // ...right leg swings back
  p.arms[0].rotation.x = -s * 0.9;                        // arms swing opposite to the legs
  p.arms[1].rotation.x = s * 0.9;
  p.root.position.y = Math.abs(Math.cos(r)) * 0.06;       // a small bounce with every step
}

// NEW: the jump pose. One knee comes up, both arms reach for the sky.
export function poseJump(p) {
  p.root.rotation.x = 0;
  p.legs[0].rotation.x = 1.0;
  p.legs[1].rotation.x = -0.3;
  p.arms[0].rotation.x = p.arms[1].rotation.x = 2.6;
}

// NEW: the slide pose. The whole body tips back and the legs point forward.
export function poseSlide(p) {
  p.root.rotation.x = 1.25;
  p.legs[0].rotation.x = p.legs[1].rotation.x = 0.3;
  p.arms[0].rotation.x = p.arms[1].rotation.x = 0.6;
}
