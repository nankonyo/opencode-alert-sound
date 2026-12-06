import assert from "node:assert/strict"
import { test } from "node:test"

import plugin, { inLocation, shouldNotify } from "../src/index.js"

test("notifies for a top-level session", () => {
  assert.equal(shouldNotify({ id: "ses_main" }, true), true)
})

test("skips subagent sessions when onlyMainSession is on", () => {
  assert.equal(shouldNotify({ id: "ses_child", parentID: "ses_main" }, true), false)
})

test("allows subagent sessions when onlyMainSession is off", () => {
  assert.equal(shouldNotify({ id: "ses_child", parentID: "ses_main" }, false), true)
})

test("notifies when the session cannot be read", () => {
  assert.equal(shouldNotify(undefined, true), true)
})

test("ignores events from another directory", () => {
  assert.equal(inLocation({ location: { directory: "/other" } }, "/mine"), false)
  assert.equal(inLocation({ location: { directory: "/mine" } }, "/mine"), true)
  assert.equal(inLocation({}, "/mine"), true)
})

test("subscribes to finished executions and stops on cleanup", async () => {
  let input
  const ctx = {
    options: {},
    event: {
      subscribe(options) {
        input = options
        return (async function* () {})()
      },
    },
    session: { get: async () => ({}) },
  }

  const dispose = await plugin.setup(ctx)
  assert.deepEqual(input.types, ["session.execution.succeeded", "session.execution.failed"])
  assert.equal(input.signal.aborted, false)

  dispose()
  assert.equal(input.signal.aborted, true)
})
