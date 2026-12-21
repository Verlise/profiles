<div align="center">

<a href="https://github.com/verlise"><img src="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:0A0C0B,55:122E20,100:1C4A32&text=Verlise&fontColor=F3F5F4&fontSize=64&fontAlignY=45&animation=twinkling" alt="Verlise" width="100%" /></a>

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=500&size=16&color=6EE7A8&center=true&vCenter=true&width=560&height=34&duration=2800&pause=1200&lines=Schema-validated+registry;JVM+presets+and+compat+matrix;Hash-pinned+pack+index;GitHub+Pages+publication" alt="Schema-validated registry" />

<p>
  <a href="https://github.com/verlise/profiles"><img src="https://skillicons.dev/icons?i=markdown&theme=dark" width="44" height="44" alt="profiles" /></a>
</p>

</div>

<br/>

This repository publishes the Verlise profiles registry at [https://verlise.github.io/profiles/](https://verlise.github.io/profiles/). It holds JSON Schemas, JVM presets, the compatibility matrix, and the pack index. The launcher treats every fetched file as untrusted until schema validation and hash checks pass.

NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:0A0C0B,35:6EE7A8,70:B794F6,100:0A0C0B" width="100%" alt="" />

<br/>

<p align="center"><img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=18&color=6EE7A8&center=true&vCenter=true&width=420&height=40&duration=1&pause=1000000&letterSpacing=6px&lines=CONTENTS" alt="Contents" /></p>

| Path | Role |
|---|---|
| [schema/](schema) | Draft 2020-12 schemas for packs, JVM presets, the compatibility matrix, and the index |
| [v1/jvm-presets.json](v1/jvm-presets.json) | Era-specific GC flag presets |
| [v1/compat.json](v1/compat.json) | Pinned Minecraft versions, loaders, and Java majors |
| [v1/index.json](v1/index.json) | Pack index. The packs array stays empty until a client release exists |

Pack publication is blocked. A curated pack needs a published `verlise/client` JAR, a matching SHA-512 sidecar, and Modrinth file hashes. No client release is published yet, so this registry does not invent pack hashes or Modrinth URLs. CI validates the schemas and preset files, then GitHub Pages serves the schemas, presets, compatibility matrix, and empty index.

Local checks:

```bash
npm ci
npm run validate
npm test
```

<img src="https://capsule-render.vercel.app/api?type=rect&height=3&color=0:0A0C0B,35:6EE7A8,70:B794F6,100:0A0C0B" width="100%" alt="" />

<br/>

<p align="center">
  <a href="https://github.com/verlise/.github/blob/main/CONTRIBUTING.md"><img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=14&color=F3F5F4&center=true&vCenter=true&width=220&height=40&duration=1&pause=1000000&background=1C4A32&lines=Contributing" alt="Contributing" /></a>&nbsp;
  <a href="https://github.com/verlise/.github/blob/main/SECURITY.md"><img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=14&color=F3F5F4&center=true&vCenter=true&width=220&height=40&duration=1&pause=1000000&background=2A1F3D&lines=Security" alt="Security" /></a>
</p>

<p align="center"><sub><i>Open source launcher and fair-play client. The game stays on the player's machine.</i></sub></p>

## License

Registry files are licensed under MIT. See [LICENSE](LICENSE).

<img src="https://capsule-render.vercel.app/api?type=waving&section=footer&height=110&color=0:0A0C0B,55:122E20,100:1C4A32" alt="" width="100%" />
