"use client";

import { useEffect, useRef } from "react";
import type { Vector3 } from "three";

/**
 * The Meshbox enclosure, loaded from the real CAD export and turning slowly.
 * It leans toward the pointer while it's over its panel, easing rather than
 * snapping. three.js is
 * imported on mount so no other page pays for it.
 */
// Where it rests (CAD is Z-up, so stood upright and tipped toward the viewer)
// and how far the pointer can lean it each way, in radians.
const REST_TILT = -Math.PI / 2 + 0.45;
const REST_SPIN = -0.7;
const LEAN = { x: 0.3, y: 0.2 };

export function Enclosure({
  color,
  className = "",
  spin: spinning = true,
  frame: framing = "box",
}: {
  color: string;
  className?: string;
  /** Turn slowly on its own. Off, it holds its angle and only leans to the pointer. */
  spin?: boolean;
  /**
   * "box" frames the camera on the shell alone, as the product page always
   * has; the antennas stand up past it. "fill" fits the whole model, antennas
   * included, as large as it can be in its canvas at any angle, and centred.
   */
  frame?: "box" | "fill";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { STLLoader } = await import("three/examples/jsm/loaders/STLLoader.js");
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 1, 5000);
      camera.position.set(0, 0, 520);

      scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 2.2));
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(300, 400, 500);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xffffff, 1.2);
      rim.position.set(-400, -100, -300);
      scene.add(rim);

      const material = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 });
      const group = new THREE.Group();
      const pivot = new THREE.Group();
      pivot.add(group);
      scene.add(pivot);

      const loader = new STLLoader();
      const parts = await Promise.all(
        [
          "/models/enclosure_body.stl",
          "/models/enclosure_lid.stl",
          "/models/enclosure_antennas.stl",
        ].map((url) => loader.loadAsync(url)),
      );
      if (disposed) return;
      const meshes = parts.map((geometry) => {
        geometry.computeVertexNormals();
        const mesh = new THREE.Mesh(geometry, material);
        group.add(mesh);
        return mesh;
      });
      // CAD is Z-up; centre it and stand it upright. The product page frames
      // the shell (body and lid) as it always has; "fill" frames everything.
      const framed = new THREE.Box3();
      for (const mesh of framing === "box" ? meshes.slice(0, 2) : meshes)
        framed.expandByObject(mesh);
      const centre = framed.getCenter(new THREE.Vector3());
      group.position.sub(centre);
      pivot.rotation.x = -Math.PI / 2;
      const size = framed.getSize(new THREE.Vector3()).length();

      // Every point of the model, centred, in every pose it can reach: at rest
      // and leaning as far as the pointer can take it, each way. "fill" frames
      // these exactly, so nothing is ever cut off. (Held still only; a model
      // that spins could show any side, so it gets the sphere around it.)
      const poses: Vector3[][] = [];
      if (framing === "fill" && !spinning) {
        const points: Vector3[] = [];
        for (const geometry of parts) {
          const at = geometry.getAttribute("position");
          for (let i = 0; i < at.count; i += 3) {
            points.push(new THREE.Vector3().fromBufferAttribute(at, i).sub(centre));
          }
        }
        const turn = new THREE.Euler();
        for (const lx of [-1, -0.5, 0, 0.5, 1]) {
          for (const ly of [-1, -0.5, 0, 0.5, 1]) {
            turn.set(REST_TILT + ly * LEAN.y, 0, REST_SPIN + lx * LEAN.x);
            poses.push(points.map((p) => p.clone().applyEuler(turn)));
          }
        }
      }

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        camera.aspect = w / h;
        const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
        const tanH = tanV * camera.aspect;
        if (framing === "box") {
          camera.position.z = size * 2.7;
        } else if (poses.length) {
          // The nearest the camera can be with every point inside the view.
          let d = 0;
          for (const pose of poses) {
            for (const p of pose) {
              d = Math.max(d, p.z + Math.abs(p.x) / tanH, p.z + Math.abs(p.y) / tanV);
            }
          }
          camera.position.z = d * 1.06;
        } else {
          camera.position.z = size / 2 / Math.sin(Math.atan(Math.min(tanV, tanH)));
        }
        camera.updateProjectionMatrix();
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);

      // Only the panel it sits in (the card's link or the hero's section)
      // steers it; anywhere else on the page, it eases back to rest.
      const panel = host.closest<HTMLElement>("a, section") ?? host;
      const target = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        const r = panel.getBoundingClientRect();
        target.x = ((e.clientX - r.left) / r.width - 0.5) * 2 * LEAN.x;
        target.y = ((e.clientY - r.top) / r.height - 0.5) * 2 * LEAN.y;
      };
      const onLeave = () => {
        target.x = 0;
        target.y = 0;
      };
      panel.addEventListener("pointermove", onMove);
      panel.addEventListener("pointerleave", onLeave);

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let spin = REST_SPIN;
      let frame = 0;
      const tick = () => {
        if (spinning && !still) spin += 0.0035;
        // Ease toward the pointer: close a tenth of the gap each frame.
        pivot.rotation.z += (spin + target.x - pivot.rotation.z) * 0.08;
        pivot.rotation.x += (REST_TILT + target.y - pivot.rotation.x) * 0.08;
        renderer.render(scene, camera);
        frame = requestAnimationFrame(tick);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        panel.removeEventListener("pointermove", onMove);
        panel.removeEventListener("pointerleave", onLeave);
        for (const geometry of parts) geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [color, spinning, framing]);

  return <div ref={ref} className={className} aria-hidden="true" />;
}
