/** Mouse / touch / gyroscope parallax — normalized -1..1, smoothly eased */
export const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

let started = false;
export function startPointer() {
  if (started) return () => undefined;
  started = true;
  const onMove = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    pointer.tx = Math.max(-1, Math.min(1, e.gamma / 25));
    pointer.ty = Math.max(-1, Math.min(1, (45 - e.beta) / 30));
  };
  let raf = 0;
  const tick = () => {
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    document.documentElement.style.setProperty('--px', pointer.x.toFixed(3));
    document.documentElement.style.setProperty('--py', pointer.y.toFixed(3));
    raf = requestAnimationFrame(tick);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('deviceorientation', onTilt, { passive: true });
  raf = requestAnimationFrame(tick);
  return () => {
    started = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('deviceorientation', onTilt);
  };
}
