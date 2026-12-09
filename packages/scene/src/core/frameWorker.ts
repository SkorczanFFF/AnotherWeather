// The drawn frame's pixels for the page (UiBacklight): reading an image back waits for the GPU, a whole frame on a weak
// one, so it waits here rather than on the page's thread.
let context: OffscreenCanvasRenderingContext2D | null = null;

const read = (bitmap: ImageBitmap) => {
  const { width, height } = bitmap;
  if (context?.canvas.width !== width || context.canvas.height !== height)
    context = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(bitmap, 0, 0);
  return { data: context.getImageData(0, 0, width, height).data, width, height };
};

// Null where a worker has no 2D canvas: the page stops reading.
addEventListener("message", ({ data: bitmap }: MessageEvent<ImageBitmap>) => {
  try {
    const sample = read(bitmap);
    postMessage(sample, { transfer: sample ? [sample.data.buffer] : [] });
  } catch {
    postMessage(null);
  } finally {
    bitmap.close();
  }
});
