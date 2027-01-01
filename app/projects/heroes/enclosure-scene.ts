import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  Euler,
  Group,
  HemisphereLight,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { unpackEnclosure } from "./enclosure-mesh";

// The 3D half of enclosure.tsx, which imports this file when it's needed: three.js and
// the model arrive together in one request that no other page pays for.

// Where it rests (CAD is Z-up, so stood upright and tipped toward the viewer)
// and how far the pointer can lean it each way, in radians.
const REST_TILT = -Math.PI / 2 + 0.45;
const REST_SPIN = -0.7;
const LEAN = { x: 0.3, y: 0.2 };
// Closer than this to where it's heading, in radians, and it has arrived: the
// last step is under a tenth of a pixel.
const STILL = 0.0002;

/**
 * Draws the enclosure into `host` and keeps it moving, but only while there is
 * something to see: it stops when it's off the screen, and once it's holding
 * still. `onDrawn` is called once the first frame is on the canvas. Returns the
 * clean-up. Throws if the browser can't do WebGL, leaving `host` as it was.
 */
export function mountEnclosure(
  host: HTMLElement,
  {
    color,
    spinning,
    framing,
    onDrawn,
  }: { color: string; spinning: boolean; framing: "box" | "fill"; onDrawn: () => void },
): () => void {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 5000);

  scene.add(new HemisphereLight(0xffffff, 0x222222, 2.2));
  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(300, 400, 500);
  scene.add(key);
  const rim = new DirectionalLight(0xffffff, 1.2);
  rim.position.set(-400, -100, -300);
  scene.add(rim);

  const { positions, index, shell } = unpackEnclosure();
  // CAD is Z-up; centre it and stand it upright. The product page frames
  // the shell (body and lid) as it always has; "fill" frames everything.
  const framed = new Box3().setFromArray(
    framing === "box" ? positions.subarray(0, shell * 3) : positions,
  );
  const centre = framed.getCenter(new Vector3());
  const size = framed.getSize(new Vector3()).length();

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.translate(-centre.x, -centre.y, -centre.z);
  // Every face is flat, so the shader works out its angle and the model
  // doesn't have to carry normals.
  const material = new MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.05,
    flatShading: true,
  });
  const pivot = new Group();
  pivot.add(new Mesh(geometry, material));
  // It starts at rest, exactly where the still picture it replaces has it.
  pivot.rotation.set(REST_TILT, 0, REST_SPIN);
  scene.add(pivot);

  // Every pose it can reach: at rest and leaning as far as the pointer can take
  // it, each way. "fill" frames these exactly, so nothing is ever cut off.
  // (Held still only; a model that spins could show any side, so it gets the
  // sphere around it.)
  const poses: Matrix4[] = [];
  if (framing === "fill" && !spinning) {
    const turn = new Euler();
    for (const lx of [-1, -0.5, 0, 0.5, 1]) {
      for (const ly of [-1, -0.5, 0, 0.5, 1]) {
        turn.set(REST_TILT + ly * LEAN.y, 0, REST_SPIN + lx * LEAN.x);
        poses.push(new Matrix4().makeRotationFromEuler(turn));
      }
    }
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    // Here, not once: zooming the page changes how sharp the screen is.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    const tanV = Math.tan(MathUtils.degToRad(camera.fov) / 2);
    const tanH = tanV * camera.aspect;
    if (framing === "box") {
      camera.position.z = size * 2.7;
    } else if (poses.length) {
      // The nearest the camera can be with every point inside the view.
      let d = 0;
      const p = new Vector3();
      for (const pose of poses) {
        for (let i = 0; i < positions.length; i += 3) {
          p.fromArray(positions, i).applyMatrix4(pose);
          d = Math.max(d, p.z + Math.abs(p.x) / tanH, p.z + Math.abs(p.y) / tanV);
        }
      }
      camera.position.z = d * 1.06;
    } else {
      camera.position.z = size / 2 / Math.sin(Math.atan(Math.min(tanV, tanH)));
    }
    camera.updateProjectionMatrix();
    // Resizing clears the canvas: draw now, so no frame is ever blank.
    renderer.render(scene, camera);
  };
  resize();
  onDrawn();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  // Only the panel it sits in (the card's link or the hero's section)
  // steers it; anywhere else on the page, it eases back to rest.
  const panel = host.closest<HTMLElement>("a, section") ?? host;
  const target = { x: 0, y: 0 };
  const turning = spinning && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let spin = REST_SPIN;
  let onScreen = false;
  let frame = 0;
  const tick = () => {
    frame = 0;
    if (turning) spin += 0.0035;
    // Ease toward the pointer: close a little of the gap each frame.
    const toZ = spin + target.x - pivot.rotation.z;
    const toX = REST_TILT + target.y - pivot.rotation.x;
    const arrived = Math.abs(toZ) < STILL && Math.abs(toX) < STILL;
    pivot.rotation.z += arrived ? toZ : toZ * 0.08;
    pivot.rotation.x += arrived ? toX : toX * 0.08;
    renderer.render(scene, camera);
    if (turning || !arrived) wake();
  };
  /** Draw from the next frame on, until it's still or off the screen. */
  const wake = () => {
    if (onScreen && !frame) frame = requestAnimationFrame(tick);
  };
  const sight = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (onScreen) return wake();
    cancelAnimationFrame(frame);
    frame = 0;
  });
  sight.observe(host);

  const onMove = (e: PointerEvent) => {
    const r = panel.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width - 0.5) * 2 * LEAN.x;
    target.y = ((e.clientY - r.top) / r.height - 0.5) * 2 * LEAN.y;
    wake();
  };
  const onLeave = () => {
    target.x = 0;
    target.y = 0;
    wake();
  };
  panel.addEventListener("pointermove", onMove);
  panel.addEventListener("pointerleave", onLeave);
  // A phone can take the canvas's memory back while the page is away. three.js
  // sets it up again, but blank, and a model at rest has no next frame coming.
  renderer.domElement.addEventListener("webglcontextrestored", wake);

  return () => {
    onScreen = false; // so nothing still to come can wake it
    cancelAnimationFrame(frame);
    observer.disconnect();
    sight.disconnect();
    renderer.domElement.removeEventListener("webglcontextrestored", wake);
    panel.removeEventListener("pointermove", onMove);
    panel.removeEventListener("pointerleave", onLeave);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
