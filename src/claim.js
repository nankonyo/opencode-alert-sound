import { createHash } from "node:crypto"
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const MAX_AGE_MS = 30_000

// OpenCode can load the same plugin in several locations. Claim an event once
// so only the first instance plays a sound for it.
export function claimPlay(key, dir = join(tmpdir(), "opencode-alert-sound"), now = Date.now()) {
  mkdirSync(dir, { recursive: true })

  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    try {
      if (now - statSync(path).mtimeMs > MAX_AGE_MS) rmSync(path, { force: true })
    } catch {}
  }

  try {
    writeFileSync(join(dir, createHash("sha1").update(key).digest("hex")), String(now), { flag: "wx" })
    return true
  } catch {
    return false
  }
}
