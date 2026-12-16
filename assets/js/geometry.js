import * as THREE from '../vendor/three.module.min.js';

// Each profile is a stack of rounded rectangular cross-sections. Thin highlights
// on the chassis and the sculpted key edges come from the actual bevels.
function shell(width, height, radius, profile) {
    const pos = [], uv = [], triangles = [];
    const steps = 10, n = 4 * (steps + 1);
    profile.forEach(([z, shrink, r = radius], layer) => {
        for (let corner = 0; corner < 4; corner++) {
            const cx = (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - r - shrink);
            const cy = (corner < 2 ? 1 : -1) * (height / 2 - r - shrink);
            for (let i = 0; i <= steps; i++) {
                const a = (corner + i / steps) * Math.PI / 2;
                const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
                pos.push(x, y, z);
                uv.push(x / width + .5, y / height + .5);
                if (layer) {
                    const p = pos.length / 3 - 1, q = (p + 1) % n ? p + 1 : layer * n;
                    triangles.push(p-n, q-n, p, q-n, q, p);
                }
            }
        }
    });
    const last = (profile.length - 1) * n;
    for (let j = 1; j < n - 1; j++) {
        if (last) triangles.push(0, j+1, j);
        triangles.push(last, last+j, last+j+1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(triangles);
    g.computeVertexNormals();
    return g;
}

function paint(w, h, draw) {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    draw(surface.getContext('2d'));
    const map = new THREE.CanvasTexture(surface);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}

function gradient(ctx, coords, stops) {
    const g = ctx.createLinearGradient(...coords);
    for (const [offset, color] of stops) g.addColorStop(offset, color);
    return g;
}

export {shell, paint, gradient};
