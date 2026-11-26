export function formatVideoDuration(value) {
  const seconds = Number(value);
  if (value == null || !Number.isFinite(seconds) || seconds <= 0) return "Duración pendiente";
  const total = Math.round(seconds);
  if (total < 1) return "Duración pendiente";
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}` : `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export function readFileVideoDuration(file, signal) {
  return new Promise(resolve => {
    if (signal?.aborted) return resolve(null);
    const video = document.createElement("video");
    let url;
    let timer;
    let done = false;
    function finish(value) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      video.removeAttribute("src");
      if (url) URL.revokeObjectURL(url);
      resolve(Number.isFinite(value) && value > 0 ? Math.round(value) : null);
    }
    function abort() { finish(null); }
    video.preload = "metadata";
    video.onloadedmetadata = () => finish(video.duration);
    video.onerror = () => finish(null);
    signal?.addEventListener("abort", abort, { once: true });
    timer = setTimeout(() => finish(null), 10000);
    try { url = URL.createObjectURL(file); video.src = url; }
    catch { finish(null); }
  });
}
