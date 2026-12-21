# Café dish rack

**Creator:** [Kay Lousberg](https://kaylousberg.com), *KayKit – Restaurant Bits 1.0*. Only the dish rack with plates from the free pack is included. It is behind the milk station on the Barista counter and is not an interaction target.

**License:** [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The author's [license at the pinned revision](https://github.com/KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0/blob/153c8a7535b48237854cb54ff6890679f8c574d1/LICENSE.txt) identifies the creator and permits personal, educational and commercial use.

**Upstream:** [official source directory](https://github.com/KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0/tree/153c8a7535b48237854cb54ff6890679f8c574d1/addons/kaykit_restaurant_bits/Assets/gltf), revision `153c8a7535b48237854cb54ff6890679f8c574d1`, under `addons/kaykit_restaurant_bits/Assets/gltf/`.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| Source: `dishrack_plates.gltf` | 3,052 | `1b5884389ac2a771710996a9331946f29135a17ba7e7a9e494a4d451c53468dc` |
| Source: `dishrack_plates.bin` | 37,920 | `cf407f6199ece5af971d6c5200c956a14ce4d83f12ca212a1d669c5a93975595` |
| Source: `restaurantbits_texture.png` | 21,070 | `1bfff8f880c5e5e1b793bc46fa1f91149b7f70766174a817b3d5962495c5e40f` |
| Shipped: `frontend/models/kaykit-dishrack.js` | 47,320 | `3f43aa6e084f1c2858a76752557611ea2c95ca5e81d32538254ee7d1d5fed62a` |

**Conversion:** the offline script verifies the three source hashes, retains all 880 indexed triangles and 1,020 vertices, quantizes positions to 1/4096 of a model unit and normals to signed bytes, and bakes the atlas sampled at each UV into linear RGB vertex colors. This approximates the original gradients without loading the 1024×1024 texture. The local data-only script is loaded only in the Barista room, including on local-file mobile WebViews. Runtime cost: one mesh, one material, no texture or additional shadow pass. The script is 7,686 bytes with `gzip -n -c`; served size depends on host compression. If unavailable, only this cosmetic prop is omitted.

**Reproduce:** from the project root, with Python 3, Pillow and the pinned upstream files available locally:

```sh
python3 docs/asset-licenses/convert-kaykit-dishrack.py /path/to/KayKit-Restaurant-Bits-1.0/addons/kaykit_restaurant_bits/Assets/gltf frontend/models/kaykit-dishrack.js
sha256sum frontend/models/kaykit-dishrack.js
```
