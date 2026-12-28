import {
  Scene,
  PerspectiveCamera,
  DirectionalLight,
  AmbientLight,
  Mesh,
  MeshStandardMaterial,
  Shape,
  Path,
  ExtrudeGeometry,
  WebGLRenderer,
} from "three";
export function reel(
  el: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setSize(260, 260, false);
  const scene = new Scene(),
    camera = new PerspectiveCamera(42, 1, 0.1, 10);
  camera.position.z = 3.2;
  const shape = new Shape();
  shape.absarc(0, 0, 1, 0, Math.PI * 2, false);
  for (let i = 0; i < 6; i++) {
    const p = new Path(),
      angle = (i * Math.PI) / 3;
    p.absarc(
      0.6 * Math.cos(angle),
      0.6 * Math.sin(angle),
      0.24,
      0,
      Math.PI * 2,
      true,
    );
    shape.holes.push(p);
  }
  const center = new Path();
  center.absarc(0, 0, 0.14, 0, Math.PI * 2, true);
  shape.holes.push(center);
  const geo = new ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    curveSegments: 24,
  });
  const material = new MeshStandardMaterial({
    color: 0xeec17a,
    roughness: 0.36,
    metalness: 0.48,
  });
  const film = new Mesh(geo, material);
  const key = new DirectionalLight(0xffead3, 4);
  key.position.set(2, 3, 4);
  scene.add(film, key, new AmbientLight(0xffcc88, 1.2));
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  function draw() {
    frame = 0;
    film.rotation.set(0.22, 0.36, media.matches ? 0 : scrollY * 0.002);
    renderer.render(scene, camera);
  }
  function update() {
    if (!frame && el.closest(".visible")) frame = requestAnimationFrame(draw);
  }
  draw();
  el.append(canvas);
  window.addEventListener("scroll", update, { passive: true });
  return () => {
    window.removeEventListener("scroll", update);
    cancelAnimationFrame(frame);
    canvas.remove();
    geo.dispose();
    material.dispose();
    renderer.dispose();
  };
}
