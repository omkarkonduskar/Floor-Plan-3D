# Third-party licences

The static build bundles React 19.3.1, React DOM 19.3.1, Scheduler 0.28.0 and Zod 4.6.7 (MIT). Full notices are carried in `public/THIRD_PARTY_NOTICES.txt` and copied to both build outputs. [React source](https://github.com/facebook/react) · [Zod source](https://github.com/colinhacks/zod)

Direct development dependencies are recorded in `package.json` and transitive versions in `pnpm-lock.yaml`. TypeScript and Playwright are Apache-2.0. Vite, its React plugin, Vitest, Testing Library, jsdom, ESLint, typescript-eslint, React Hooks lint rules, Prettier and the installed DefinitelyTyped definitions are MIT. Playwright downloads browser binaries for testing only.

Room clipping bundles polygon-clipping 0.15.7 and splaytree 3.2.4 (MIT), plus robust-predicates 3.0.3 (Unlicense). Their notices are included with the static build. [Polygon-clipping](https://github.com/mfogel/polygon-clipping) · [splaytree](https://github.com/w8r/splay-tree) · [robust-predicates](https://github.com/mourner/robust-predicates)

The 3D preview bundles Three.js 0.187.0 and its OrbitControls under the MIT licence, with a notice in both build outputs. [Three.js](https://github.com/mrdoob/three.js)

The shell uses system fonts and original CSS shapes. It distributes no third-party images, icons, textures, models, fonts or example projects.

Phase 4 furniture meshes, thumbnails and default texture patterns are procedural project code under MIT. Imported textures remain local to their project. The user supplies any licences needed to redistribute their imports.
