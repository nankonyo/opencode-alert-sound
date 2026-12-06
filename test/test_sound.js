import assert from "node:assert/strict"
import { EventEmitter } from "node:events"
import { test } from "node:test"

import { playSound, players } from "../src/sound.js"

function fakeSpawn(missing) {
  const calls = []
  const spawn = (command, args) => {
    calls.push(command)
    const child = new EventEmitter()
    child.unref = () => {}
    queueMicrotask(() => {
      if (missing.has(command)) child.emit("error", new Error("not found"))
      else child.emit("spawn")
    })
    return child
  }
  return { calls, spawn }
}

test("uses afplay on macOS", () => {
  assert.deepEqual(players("darwin", "/tmp/a.wav"), [["afplay", ["/tmp/a.wav"]]])
})

test("falls back to the next player when one is missing", async () => {
  const { calls, spawn } = fakeSpawn(new Set(["paplay", "pw-play"]))
  const played = await playSound("/tmp/a.wav", { platform: "linux", spawn })
  assert.equal(played, true)
  assert.deepEqual(calls, ["paplay", "pw-play", "aplay"])
})

test("reports failure when no player is available", async () => {
  const { calls, spawn } = fakeSpawn(new Set(["paplay", "pw-play", "aplay", "ffplay", "canberra-gtk-play"]))
  const played = await playSound("/tmp/a.wav", { platform: "linux", spawn })
  assert.equal(played, false)
  assert.equal(calls.length, 5)
})

test("skips players missing synchronously", async () => {
  const spawn = (command) => {
    if (command === "paplay") throw new Error("bad args")
    const child = new EventEmitter()
    child.unref = () => {}
    queueMicrotask(() => child.emit("spawn"))
    return child
  }
  const played = await playSound("/tmp/a.wav", { platform: "linux", spawn })
  assert.equal(played, true)
})
