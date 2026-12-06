import { createHash, timingSafeEqual } from "node:crypto";

/** Return `true` iff both tokens are defined, non-empty and equal */
export function authTokensMatch(
  a: string | undefined,
  b: string | undefined,
): boolean {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return (
    !!a && !!b && a !== "" && b !== "" && timingSafeEqual(digest(a), digest(b))
  );
}
