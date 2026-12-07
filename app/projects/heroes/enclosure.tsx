"use client";

import { useEffect, useRef } from "react";

/**
 * The Meshbox enclosure, loaded from the real CAD export and turning slowly.
 * It leans toward the pointer while it's over its panel, easing rather than
 * snapping. three.js is
 * imported on mount so no other page pays for it.
 */
export function Enclosure({
  color,
  className = "",
  spin: spinning = true,
}: {
  color: string;
  className?: string;
  /** Turn slowly on its own. Off, it holds its angle and only leans to the pointer. */
  spin?: boolean;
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
        ["/models/enclosure_body.stl", "/models/enclosure_lid.stl"].map((url) =>
          loader.loadAsync(url),
        ),
      );
      if (disposed) return;
      for (const geometry of parts) {
        geometry.computeVertexNormals();
        group.add(new THREE.Mesh(geometry, material));
      }
      // CAD is Z-up; centre the assembly and stand it upright.
      const box = new THREE.Box3().setFromObject(group);
      const centre = box.getCenter(new THREE.Vector3());
      group.position.sub(centre);
      pivot.rotation.x = -Math.PI / 2;
      const size = box.getSize(new THREE.Vector3()).length();
      camera.position.z = size * 2.7;

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        camera.aspect = w / h;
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
        target.x = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
        target.y = ((e.clientY - r.top) / r.height - 0.5) * 0.4;
      };
      const onLeave = () => {
        target.x = 0;
        target.y = 0;
      };
      panel.addEventListener("pointermove", onMove);
      panel.addEventListener("pointerleave", onLeave);

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let spin = -0.7;
      let frame = 0;
      const tick = () => {
        if (spinning && !still) spin += 0.0035;
        // Ease toward the pointer: close a tenth of the gap each frame.
        pivot.rotation.z += (spin + target.x - pivot.rotation.z) * 0.08;
        pivot.rotation.x += (-Math.PI / 2 + 0.45 + target.y - pivot.rotation.x) * 0.08;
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
  }, [color, spinning]);

  return <div ref={ref} className={className} aria-hidden="true" />;
}
