import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { claimPlay } from "./claim.js"
import { playSound } from "./sound.js"

const DEFAULT_SOUND = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "notify.wav")

export function shouldNotify(session, onlyMainSession) {
  return !onlyMainSession || !session?.parentID
}

export function inLocation(event, directory) {
  return !event.location?.directory || event.location.directory === directory
}

export default {
  id: "opencode-alert-sound",
  async setup(ctx) {
    const sound = typeof ctx.options.sound === "string" ? ctx.options.sound : DEFAULT_SOUND
    const onlyMainSession = ctx.options.onlyMainSession !== false
    const controller = new AbortController()

    void (async () => {
      for await (const event of ctx.event.subscribe({
        types: ["session.execution.succeeded", "session.execution.failed"],
        signal: controller.signal,
      })) {
        if (!inLocation(event, ctx.location.directory)) continue
        const session = await ctx.session.get({ sessionID: event.data.sessionID }).catch(() => undefined)
        if (!shouldNotify(session, onlyMainSession)) continue
        if (!claimPlay(event.id)) continue

        void playSound(sound)
      }
    })().catch((error) => {
      if (!controller.signal.aborted) console.error("[opencode-alert-sound]", error)
    })

    return () => controller.abort()
  },
}
