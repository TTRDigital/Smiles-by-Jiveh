/*
 * One name per image file, past our image pipeline and Next/Image/Sanity URL params, shared by the image checks:
 *   /_img/images/treatments/teeth-whitening-640.webp   -> treatments/teeth-whitening
 *   /_next/image?url=%2Fimages%2Fteam%2Fx.jpg&w=1080    -> team/x
 *   https://cdn.sanity.io/images/p/d/<hash>-1536x1024.webp?w=640 -> sanity:<hash>
 */
export function normalise(raw) {
  if (!raw) return null;
  const s = raw.trim().replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
  if (!s || s === "none" || s.startsWith("data:")) return null;
  let u;
  try {
    u = new URL(s, "https://x.invalid");
  } catch {
    return s;
  }
  if (u.pathname.startsWith("/_next/image") && u.searchParams.get("url")) return normalise(u.searchParams.get("url"));
  if (u.hostname === "cdn.sanity.io") {
    // The seed keeps a photo's local path in its Sanity file name, and the site adds it to the URL (?f=images__team__x.jpg).
    const f = u.searchParams.get("f");
    if (f && /^images__/.test(f)) return normalise("/" + f.replace(/__/g, "/"));
    const m = u.pathname.match(/\/images\/[^/]+\/[^/]+\/([a-f0-9]+)-\d+x\d+\.\w+/);
    return m ? `sanity:${m[1]}` : u.pathname;
  }
  let p = decodeURIComponent(u.pathname);
  p = p.replace(/^\/_img\//, "/").replace(/^\/images\//, "/").replace(/^\/wp-content\/uploads\/(\d+\/\d+\/)?/, "/");
  p = p.replace(/\.(webp|jpe?g|png|gif|avif|svg|mp4|webm)$/i, "");
  p = p.replace(/-\d{2,4}$/, ""); // our pipeline's width suffix (x-640.webp)
  p = p.replace(/-\d+x\d+$/, ""); // WordPress-style size suffix
  return p.replace(/^\//, "");
}
