import { spawn } from "node:child_process"

// Player arguments per platform, in fallback order. The first command that
// actually starts wins; missing players are skipped.
export function players(platform, file) {
  if (platform === "darwin") return [["afplay", [file]]]
  if (platform === "win32") {
    const quoted = file.replaceAll("'", "''")
    return [["powershell", ["-NoProfile", "-NonInteractive", "-Command", `(New-Object Media.SoundPlayer '${quoted}').PlaySync()`]]]
  }
  return [
    ["paplay", [file]],
    ["pw-play", [file]],
    ["aplay", ["-q", file]],
    ["ffplay", ["-nodisp", "-autoexit", "-loglevel", "quiet", file]],
    ["canberra-gtk-play", ["-f", file]],
  ]
}

function start(run, command, args) {
  return new Promise((resolve) => {
    let child
    try {
      child = run(command, args, { stdio: "ignore", detached: true })
    } catch {
      resolve(false)
      return
    }
    child.once("error", () => resolve(false))
    child.once("spawn", () => {
      child.unref()
      resolve(true)
    })
  })
}

export async function playSound(file, { platform = process.platform, spawn: run = spawn } = {}) {
  for (const [command, args] of players(platform, file)) {
    if (await start(run, command, args)) return true
  }
  return false
}
