import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import assert from "node:assert/strict"
import test from "node:test"
import { loadValidators, validatePack, validateRepository } from "../scripts/validate.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")

function readFixture(name) {
  return JSON.parse(readFileSync(join(root, "test", "fixtures", name), "utf8"))
}

test("committed registry JSON matches the schemas", () => {
  const summary = validateRepository(root)
  assert.equal(summary.packCount, 0)
  assert.equal(summary.presetCount, 6)
  assert.equal(summary.compatCount, 12)
})

test("valid pack fixture is accepted", () => {
  const validators = loadValidators(root)
  validatePack(readFixture("pack-valid.json"), validators)
})

test("pack with a bad hash is rejected", () => {
  const validators = loadValidators(root)
  assert.throws(() => validatePack(readFixture("pack-bad-hash.json"), validators), /sha512|pattern/)
})

test("pack with a non-Modrinth mod URL is rejected", () => {
  const validators = loadValidators(root)
  assert.throws(() => validatePack(readFixture("pack-bad-url.json"), validators), /url|pattern/)
})
