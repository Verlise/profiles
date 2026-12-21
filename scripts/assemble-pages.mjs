import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const site = join(root, "_site")

rmSync(site, { recursive: true, force: true })
mkdirSync(site, { recursive: true })
cpSync(join(root, "index.html"), join(site, "index.html"))
cpSync(join(root, "schema"), join(site, "schema"), { recursive: true })
cpSync(join(root, "v1"), join(site, "v1"), { recursive: true })
writeFileSync(join(site, ".nojekyll"), "")
