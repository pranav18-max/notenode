import { initials } from "../lib/format";

export function Avatar({ name, url, size = 36 }: { name: string; url?: string | null; size?: number }) {
  const s = { width: size, height: size };
  return url
    ? <img className="avatar" src={url} alt="" style={s} />
    : <span className="avatar avatar-i" style={{ ...s, fontSize: size * 0.38 }} aria-hidden="true">{initials(name)}</span>;
}
