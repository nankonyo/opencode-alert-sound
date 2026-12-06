import assert from "node:assert/strict"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"

import { claimPlay } from "../src/claim.js"

test("only the first instance claims an event", () => {
  const dir = mkdtempSync(join(tmpdir(), "alert-claim-"))
  try {
    assert.equal(claimPlay("evt_1", dir), true)
    assert.equal(claimPlay("evt_1", dir), false)
    assert.equal(claimPlay("evt_2", dir), true)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test("reclaims an event after the claim goes stale", () => {
  const dir = mkdtempSync(join(tmpdir(), "alert-claim-"))
  try {
    const now = Date.now()
    assert.equal(claimPlay("evt_1", dir, now), true)
    assert.equal(claimPlay("evt_1", dir, now + 60_000), true)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
