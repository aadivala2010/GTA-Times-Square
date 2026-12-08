import * as THREE from 'three';

// Small sewn edges follow the existing skinned garment. Sampling its weights keeps every edge
// attached to Kofi's animation without another rig or texture atlas.
export function addKofiDetails(lods) {
  const cloth = lods[0].cloth;
  if (!cloth) return;
  // Lift the short-hair shell above the scalp so its existing strand alpha has a visible edge.
  for (const parts of lods.slice(0, 2)) {
    const fur = parts.fur;
    if (!fur) continue;
    const fp = fur.attributes.position, fn = fur.attributes.normal;
    for (let i = 0; i < fp.count; i++) {
      if (fp.getY(i) < 1.65) continue;
      const amount = 0.003 + 0.002 * Math.max(0, Math.min(1, (fp.getY(i) - 1.65) / 0.09));
      fp.setXYZ(i, fp.getX(i) + fn.getX(i) * amount, fp.getY(i) + fn.getY(i) * amount, fp.getZ(i) + fn.getZ(i) * amount);
    }
    fp.needsUpdate = true;
  }
  // Give the cheekbones and nose bridge a little real relief under street lighting.
  const head = lods[0].head;
  if (head) {
    const hp = head.attributes.position, hn = head.attributes.normal;
    for (let i = 0; i < hp.count; i++) {
      const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
      if (z < 0.09 || y < 1.59 || y > 1.7) continue;
      const cheek = Math.max(0, 1 - Math.abs(Math.abs(x) - 0.045) / 0.025) * Math.max(0, 1 - Math.abs(y - 1.635) / 0.035);
      const bridge = Math.max(0, 1 - Math.abs(x) / 0.018) * Math.max(0, 1 - Math.abs(y - 1.665) / 0.028);
      const amount = cheek * 0.002 + bridge * 0.0015;
      hp.setXYZ(i, x + hn.getX(i) * amount, y + hn.getY(i) * amount, z + hn.getZ(i) * amount);
    }
    hp.needsUpdate = true;
  }
  for (const [li, parts] of lods.entries()) {
    if (li > 1 || !parts.cloth) continue;
    const geo = parts.cloth, pos = geo.attributes.position, normal = geo.attributes.normal;
    const a = pos.array;
    for (let i = 0; i < pos.count; i++) {
      const j = i * 3, x = a[j], y = a[j + 1], z = a[j + 2];
      if (Math.abs(x) > 0.4 || y < -0.02 || y > 1.6) continue;
      let lift = 0;
      if (z > 0.025 && y > 1.0 && y < 1.49) {
        // Uneven cloth tension around the chest, waist and sleeve heads.
        lift = 0.005 * Math.sin(y * 53 + x * 24) * Math.max(0, 1 - Math.abs(x) * 3);
      } else if (y > 0.16 && y < 0.92 && z > -0.01) {
        // Knee and thigh creases have a real change in surface normal and silhouette.
        lift = 0.006 * Math.sin(y * 71 + Math.abs(x) * 19) * (0.55 + 0.45 * Math.max(0, z / 0.14));
      } else if (y < 0.12 && z > 0.11) {
        lift = 0.007 * Math.max(0, (z - 0.11) / 0.1); // rounded shoe toe
      }
      a[j] += normal.getX(i) * lift;
      a[j + 1] += normal.getY(i) * lift;
      a[j + 2] += normal.getZ(i) * lift;
    }
    pos.needsUpdate = true;
  }

  const p = cloth.attributes.position, n = cloth.attributes.normal;
  const skinIndex = cloth.attributes.skinIndex, skinWeight = cloth.attributes.skinWeight;
  const positions = [], normals = [], colors = [], indices = [], weights = [], triangles = [];
  const front = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.abs(x) < 0.3 && y > 0.02 && y < 1.55 && z > 0.015) front.push(i);
  }
  function sample(x, y, region) {
    let best = -1, score = Infinity;
    for (const i of front) {
      const py = p.getY(i);
      if (region === 'shirt' && py < 1.02 || region === 'jeans' && (py < 0.16 || py > 0.94) || region === 'shoe' && py > 0.13) continue;
      const dx = p.getX(i) - x, dy = py - y, z = p.getZ(i);
      const d = dx * dx + dy * dy + Math.max(0, region === 'shoe' ? 0.14 - z : 0.07 - z) ** 2;
      if (d < score) { score = d; best = i; }
    }
    return best;
  }
  function stitch(path, region, color, width = 0.004) {
    const base = positions.length / 3;
    for (let k = 0; k < path.length; k++) {
      const [x, y] = path[k], i = sample(x, y, region);
      if (i < 0) return;
      const prev = path[Math.max(0, k - 1)], next = path[Math.min(path.length - 1, k + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1], len = Math.hypot(dx, dy) || 1;
      for (const side of [-1, 1]) {
        positions.push(x + side * dy / len * width, y - side * dx / len * width, p.getZ(i) + 0.003);
        normals.push(n.getX(i), n.getY(i), n.getZ(i));
        colors.push(...color);
        for (let c = 0; c < 4; c++) { indices.push(skinIndex.getComponent(i, c)); weights.push(skinWeight.getComponent(i, c)); }
      }
      if (k) { const q = base + 2 * k; triangles.push(q - 2, q - 1, q, q - 1, q + 1, q); }
    }
  }
  const white = [0.66, 0.68, 0.67], shade = [0.48, 0.52, 0.55], denim = [0.37, 0.48, 0.62], sole = [0.55, 0.57, 0.56];
  stitch([[-0.015, 1.48], [-0.012, 1.39], [-0.01, 1.29], [-0.01, 1.17]], 'shirt', shade);
  stitch([[-0.13, 1.39], [-0.09, 1.43], [-0.04, 1.46]], 'shirt', white);
  stitch([[0.04, 1.46], [0.09, 1.43], [0.13, 1.39]], 'shirt', white);
  stitch([[-0.14, 1.03], [-0.07, 1.015], [0, 1.01], [0.07, 1.015], [0.14, 1.03]], 'shirt', shade);
  for (const side of [-1, 1]) {
    stitch([[side * 0.035, 0.91], [side * 0.085, 0.88], [side * 0.135, 0.87], [side * 0.15, 0.83]], 'jeans', denim);
    stitch([[side * 0.17, 0.84], [side * 0.16, 0.67], [side * 0.15, 0.49], [side * 0.14, 0.28]], 'jeans', shade);
    stitch([[side * 0.065, 0.55], [side * 0.11, 0.535], [side * 0.155, 0.55]], 'jeans', denim);
    stitch([[side * 0.07, 0.41], [side * 0.12, 0.395], [side * 0.15, 0.405]], 'jeans', denim);
    stitch([[side * 0.055, 0.083], [side * 0.105, 0.075], [side * 0.155, 0.08]], 'shoe', sole, 0.0035);
  }
  stitch([[0.006, 0.91], [0.008, 0.85], [0.027, 0.79]], 'jeans', shade);
  const detail = new THREE.BufferGeometry();
  detail.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  detail.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  detail.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  detail.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4));
  detail.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  detail.setIndex(triangles);
  detail.boundingSphere = cloth.boundingSphere;
  detail.boundingBox = cloth.boundingBox;
  lods[0].detail = detail;
}
