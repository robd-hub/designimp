import { track as vaTrack } from "@vercel/analytics";

// Privacy-friendly custom events for /play (Vercel Web Analytics, no cookies).
// Only fixed ids and labels go in: never a business name, an email or anything a visitor typed.
type Props = Record<string, string | number | boolean>;
export function track(event: string, props?: Props) {
  try {
    vaTrack(event, props);
  } catch {}
}
