import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import Ajv2020 from "ajv/dist/2020.js"
import addFormats from "ajv-formats"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")

export const PINNED_TARGETS = [
  ["1.8.9", "forge", 8],
  ["1.12.2", "forge", 8],
  ["1.16.5", "fabric", 8],
  ["1.18.2", "fabric", 17],
  ["1.19.4", "fabric", 17],
  ["1.20.1", "fabric", 17],
  ["1.20.4", "fabric", 17],
  ["1.20.6", "fabric", 21],
  ["1.21.1", "fabric", 21],
  ["1.21.11", "fabric", 21],
  ["26.3", "fabric", 25],
  ["26.4.1", "fabric", 25],
]

const REQUIRED_PRESETS = [
  "java8-g1",
  "java17-g1",
  "java21-zgc",
  "java21-g1",
  "java25-zgc",
  "java25-g1",
]

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"))
}

function createAjv() {
  const ajv = new Ajv2020({ allErrors: true, strict: true })
  addFormats(ajv)
  return ajv
}

function compile(ajv, schemaPath) {
  return ajv.compile(readJson(schemaPath))
}

function formatErrors(validate) {
  return (validate.errors ?? [])
    .map((error) => `${error.instancePath || "/"} ${error.message}`)
    .join("; ")
}

export function loadValidators(baseDir = root) {
  const ajv = createAjv()
  return {
    pack: compile(ajv, join(baseDir, "schema", "pack.schema.json")),
    jvmPresets: compile(ajv, join(baseDir, "schema", "jvm-presets.schema.json")),
    compat: compile(ajv, join(baseDir, "schema", "compat.schema.json")),
    index: compile(ajv, join(baseDir, "schema", "index.schema.json")),
  }
}

export function validateAgainst(validate, data, label) {
  if (validate(data)) return
  throw new Error(`${label}: ${formatErrors(validate)}`)
}

export function validatePack(data, validators = loadValidators()) {
  validateAgainst(validators.pack, data, "pack")
}

function assertJvmSemantics(catalog) {
  for (const id of REQUIRED_PRESETS) {
    if (!catalog.presets[id]) {
      throw new Error(`jvm-presets.json is missing preset ${id}`)
    }
  }

  const java21Zgc = catalog.presets["java21-zgc"].flags
  if (!java21Zgc.includes("-XX:+ZGenerational")) {
    throw new Error("java21-zgc must include -XX:+ZGenerational")
  }

  for (const [id, preset] of Object.entries(catalog.presets)) {
    if (preset.javaMajor >= 25 && preset.flags.includes("-XX:+ZGenerational")) {
      throw new Error(`${id} must not include -XX:+ZGenerational`)
    }
  }

  for (const rule of catalog.selection) {
    if (!catalog.presets[rule.presetId]) {
      throw new Error(`selection references unknown preset ${rule.presetId}`)
    }
    if (rule.otherwisePresetId && !catalog.presets[rule.otherwisePresetId]) {
      throw new Error(`selection references unknown preset ${rule.otherwisePresetId}`)
    }
  }
}

function assertCompatCoverage(compat) {
  for (const [minecraftVersion, loader, javaMajor] of PINNED_TARGETS) {
    const match = compat.entries.find(
      (entry) => entry.minecraftVersion === minecraftVersion && entry.loader === loader,
    )
    if (!match) {
      throw new Error(`compat.json is missing ${minecraftVersion} ${loader}`)
    }
    if (match.javaMajor !== javaMajor) {
      throw new Error(`compat.json Java major for ${minecraftVersion} must be ${javaMajor}`)
    }
  }
}

function listPackFiles(baseDir) {
  const packsDir = join(baseDir, "v1", "packs")
  try {
    return readdirSync(packsDir)
      .filter((name) => name.endsWith(".json"))
      .map((name) => join(packsDir, name))
  } catch (error) {
    if (error && error.code === "ENOENT") return []
    throw error
  }
}

function sha256File(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex")
}

export function validateRepository(baseDir = root) {
  const validators = loadValidators(baseDir)
  const index = readJson(join(baseDir, "v1", "index.json"))
  const jvmPresets = readJson(join(baseDir, "v1", "jvm-presets.json"))
  const compat = readJson(join(baseDir, "v1", "compat.json"))

  validateAgainst(validators.index, index, "v1/index.json")
  validateAgainst(validators.jvmPresets, jvmPresets, "v1/jvm-presets.json")
  validateAgainst(validators.compat, compat, "v1/compat.json")
  assertJvmSemantics(jvmPresets)
  assertCompatCoverage(compat)

  const packFiles = listPackFiles(baseDir)
  const indexedIds = new Set(index.packs.map((pack) => pack.id))

  for (const packPath of packFiles) {
    const pack = readJson(packPath)
    validateAgainst(validators.pack, pack, packPath)
    if (!indexedIds.has(pack.id)) {
      throw new Error(`pack ${pack.id} is not listed in v1/index.json`)
    }
  }

  for (const entry of index.packs) {
    const packPath = join(baseDir, entry.path)
    const digest = sha256File(packPath)
    if (digest !== entry.sha256) {
      throw new Error(`index sha256 mismatch for ${entry.id}`)
    }
  }

  if (packFiles.length === 0 && index.packs.length !== 0) {
    throw new Error("index lists packs that are not published")
  }

  return {
    packCount: packFiles.length,
    presetCount: Object.keys(jvmPresets.presets).length,
    compatCount: compat.entries.length,
  }
}

function isDirectRun() {
  const entry = process.argv[1]
  if (!entry) return false
  return import.meta.url === pathToFileURL(resolve(entry)).href
}

if (isDirectRun()) {
  const summary = validateRepository()
  console.log(
    `Validated ${summary.presetCount} JVM presets, ${summary.compatCount} compatibility rows, and ${summary.packCount} packs.`,
  )
}
