"""Offline conversion of one pinned CC0 KayKit prop. Arguments: source gltf folder, output JS."""
import hashlib
import json
import struct
import sys
from pathlib import Path

from PIL import Image

folder, target = map(Path, sys.argv[1:])
hashes = {
    'dishrack_plates.gltf': '1b5884389ac2a771710996a9331946f29135a17ba7e7a9e494a4d451c53468dc',
    'dishrack_plates.bin': 'cf407f6199ece5af971d6c5200c956a14ce4d83f12ca212a1d669c5a93975595',
    'restaurantbits_texture.png': '1bfff8f880c5e5e1b793bc46fa1f91149b7f70766174a817b3d5962495c5e40f',
}
for name, digest in hashes.items():
    if hashlib.sha256((folder / name).read_bytes()).hexdigest() != digest:
        raise ValueError('Expected pinned KayKit input: ' + name)
gltf = json.loads((folder / 'dishrack_plates.gltf').read_text())
blob = (folder / 'dishrack_plates.bin').read_bytes()
atlas = Image.open(folder / 'restaurantbits_texture.png').convert('RGB')
primitive = gltf['meshes'][0]['primitives'][0]


def read_values(index, fmt):
    acc = gltf['accessors'][index]
    view = gltf['bufferViews'][acc['bufferView']]
    start = view['byteOffset']
    return list(struct.iter_unpack('<' + fmt, blob[start:start + view['byteLength']]))


def to_linear(channel):
    s = channel / 255
    return round(255 * (s / 12.92 if s <= .04045 else ((s + .055) / 1.055) ** 2.4))


attrs = primitive['attributes']
points = read_values(attrs['POSITION'], 'fff')
normals = read_values(attrs['NORMAL'], 'fff')
uvs = read_values(attrs['TEXCOORD_0'], 'ff')
mesh = dict(v=1, p=[], n=[], c=[], i=[])
unique, remap = {}, []
for position, normal, (u, v) in zip(points, normals, uvs):
    # glTF texture coordinates and Pillow images both start at the top left.
    texel = atlas.getpixel((min(atlas.width - 1, int(u * atlas.width)),
                            min(atlas.height - 1, int(v * atlas.height))))
    p = tuple(round(a * 4096) for a in position)
    n = tuple(round(a * 127) for a in normal)
    c = tuple(map(to_linear, texel))
    vertex = p, n, c
    if vertex not in unique:
        unique[vertex] = len(unique)
        mesh['p'].extend(p)
        mesh['n'].extend(n)
        mesh['c'].extend(c)
    remap.append(unique[vertex])
mesh['i'] = [remap[i] for i, in read_values(primitive['indices'], 'H')]
target.write_bytes(('// Kay Lousberg, KayKit Restaurant Bits 1.0 (CC0). See docs/asset-licenses/KAYKIT-CREDITS.md.\n'
                    'window.SynapKorDishRackData=' + json.dumps(mesh, separators=(',', ':')) + ';\n').encode())
print(f'{len(unique)} vertices; {len(mesh["i"]) // 3} triangles; {target.stat().st_size} bytes')
