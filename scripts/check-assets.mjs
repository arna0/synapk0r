import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const restricted = ['hand.obj', 'hand_diffuse.jpg', 'hand_normal.jpg', 'walker.fbx'];
for (const area of ['frontend', 'mobile/assets/sim']) {
  for (const filename of restricted) {
    if (existsSync(path.join(root, area, 'models', filename))) {
      throw new Error('Unconfirmed third-party asset in release content: ' + area + '/models/' + filename);
    }
  }
}
for (const file of ['models.js', 'npc.js']) {
  const source = readFileSync(path.join(root, 'frontend/js', file), 'utf8');
  if (/models\/(hand|walker)/.test(source)) throw new Error('External scanned asset reference in ' + file);
}

// Verify the exact reviewed derivative, not merely the name or file extension.
const kaykit = 'models/kaykit-dishrack.js';
const kaykitSHA256 = '3f43aa6e084f1c2858a76752557611ea2c95ca5e81d32538254ee7d1d5fed62a';
for (const area of ['frontend', 'mobile/assets/sim']) {
  if (!existsSync(path.join(root, area))) continue;
  const data = readFileSync(path.join(root, area, kaykit));
  if (data.length !== 47320 || createHash('sha256').update(data).digest('hex') !== kaykitSHA256) {
    throw new Error('KayKit asset differs from the reviewed model: ' + area + '/' + kaykit);
  }
}
console.log('Asset check passed: scanned models excluded; reviewed KayKit prop matches.');
