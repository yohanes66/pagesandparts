import { observeGalleryPlayback } from "./gallery-playback";
/** Nothing starts by itself for people who asked for less motion or less data. */
export const calm =
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** Plays a muted video while it is on screen. With data-from and data-to it loops only that part. */
export function playInView(video: HTMLVideoElement) {
  if (calm) return;
  const from = Number(video.dataset.from ?? 0);
  const to = Number(video.dataset.to ?? Infinity);
  if (to < Infinity) video.addEventListener("timeupdate", () => { if (video.currentTime >= to) video.currentTime = from; });
  observeGalleryPlayback(video, playing => {
    if (!playing) return video.pause();
    if (video.currentTime < from || video.currentTime > to) video.currentTime = from;
    video.play().catch(() => {}); // The browser may refuse, for example in low power mode. The poster stays.
  });
}
