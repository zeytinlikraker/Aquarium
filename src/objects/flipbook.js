export function flipbook(scene, image, frames, offset = 0) {
  let i = 0;
  const step = () => {
    const [key, ms] = frames[i];
    image.setTexture(key);
    i = (i + 1) % frames.length;
    scene.time.delayedCall(ms, step);
  };
  scene.time.delayedCall(offset, step);
}
