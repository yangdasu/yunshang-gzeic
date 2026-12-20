// Rig, skin weights, material shaders and animation from yunshang-guicai
// v0.1.8, game.js (38b5758b). Mesh payloads are stored separately.
import {BufferGeometry, BufferAttribute, Group, Bone, MathUtils, MeshStandardMaterial, MeshBasicMaterial, Vector3, Quaternion, Uint16BufferAttribute, Float32BufferAttribute, Color, TubeGeometry, SkinnedMesh, Skeleton, Mesh, SphereGeometry, DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, DoubleSide, CatmullRomCurve3} from 'three'
import naiwa from './assets/naiwa.mesh'
import niulai from './assets/niulai.mesh'
import feidudu from './assets/feidudu.mesh'
let frogParts, bullData, rooData
async function inflate(encoded) {
  const bytes = Uint8Array.from(atob(encoded), c=>c.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
export async function prepareRoles() {
  const [frog, bull, roo] = await Promise.all([naiwa, niulai, feidudu].map(inflate))
  frogParts = JSON.parse(new TextDecoder().decode(frog))
  bullData = bull
  rooData = roo
}
var { PI: rj, sin: sj, cos: ij } = Math, sides = [-1, 1], sphere = new SphereGeometry(1, 28, 20), palette = /* @__PURE__ */ new Map();
function material(n) {
  return n.isMaterial ? n : (palette.has(n) || palette.set(n, new MeshStandardMaterial({ color: n, roughness: 0.72 })), palette.get(n));
}
function place(n, e, t = 0, f = 0, r = 0) {
  return n.add(e), e.position.set(t, f, r), e;
}
function joint(n, ...e) {
  return place(n, new Group(), ...e);
}
function mesh(n, e, t, ...f) {
  let r = place(n, new Mesh(e, material(t)), ...f);
  return r.castShadow = true, r;
}
function oval(n, e, t, f, r, s, i = s, u = s) {
  let c = mesh(n, sphere, e, t, f, r);
  return c.scale.set(s, i, u), c;
}
function stroke(n, e, t, f) {
  let r = new CatmullRomCurve3(f.map((s) => new Vector3(...s)));
  return mesh(n, new TubeGeometry(r, 16, t, 7, false), e);
}
function loft(n, e, t, f, r, s = 32) {
  let i = [], u = [], c = [], d = [], v = [];
  for (let [X, z, H = z, p = 0, h = 0] of t) i.push(new Vector3(p, X, h)), u.push(new Vector3(z, H, 0));
  let P = new CatmullRomCurve3(i, false, "catmullrom", 0.35), o = new CatmullRomCurve3(u, false, "catmullrom", 0.35), a = (t.length - 1) * 4;
  function b(X) {
    let z = o.getPoint(X), H = X * (t.length - 1), p = Math.min(t.length - 2, Math.floor(H));
    return (p === 1 && u[0].x === 0 && i[1].y - i[0].y < 0.018 || p === t.length - 3 && u.at(-1).x === 0 && i.at(-1).y - i.at(-2).y < 0.03) && z.lerpVectors(u[p], u[p + 1], H - p), z;
  }
  for (let X = 0; X <= a; X++) {
    let { x: z, y: H, z: p } = P.getPoint(X / a), h = b(X / a);
    for (let T = 0; T < s; T++) {
      let O = T * 2 * rj / s, y = z + h.x * sj(O), R = p + h.y * ij(O);
      if (c.push(...r ? r(y, H, R, O) : [y, H, R]), f && d.push(...f(y, H, R, O).toArray()), X) {
        let N = (X - 1) * s + T, l = (X - 1) * s + (T + 1) % s;
        v.push(N, l, N + s, l, l + s, N + s);
      }
    }
  }
  let m = new BufferGeometry();
  return m.setAttribute("position", new Float32BufferAttribute(c, 3)), f && m.setAttribute("color", new Float32BufferAttribute(d, 3)), m.setIndex(v), m.computeVertexNormals(), mesh(n, m, f ? new MeshStandardMaterial({ vertexColors: true }) : e);
}
var f0 = new MeshBasicMaterial({ color: 16777215 }), blend = (n, e, t) => new Color(n).lerp(new Color(e), MathUtils.clamp(t, 0, 1));
function glints(n, e, t, f, r) {
  oval(n, f0, e, t, f, r), oval(n, f0, e - r * 2.2, t - r * 2.4, f, r * 0.44);
}
var Ed = new Vector3(), Ka = new Vector3(), dj = new Quaternion();
function reachGrip(n, e, t, f, r, s) {
  let i = n.parent;
  Ed.copy(t).multiplyScalar(1 / 0.84).sub(e.position).sub(i.position), Ed.applyQuaternion(dj.copy(i.quaternion).invert()).divide(i.scale).sub(n.position), Ka.set(f, r, s), n.scale.setScalar(Ed.length() / Ka.length()), n.quaternion.setFromUnitVectors(Ka.normalize(), Ed.normalize());
}
var { sin: fs, cos: Zr, abs: ic, max: c3, min: vj } = Math, t1 = MathUtils.smoothstep, c0 = new MeshBasicMaterial({ color: 16776175 }), d0 = new MeshStandardMaterial({ color: 3348240, roughness: 0.33 }), aj = 13541202, oj = 16771994, Pj = 16764440, zj = 11174790, sc = (n, e, t, f) => 1 - t1((n / t) ** 2 + (e / f) ** 2, 0.84, 1.08);
function coatColor(n, e, t, f, r, s, i) {
  let u = ic(n);
  if (!i) {
    let X = (1 - t1((n / 65) ** 2 + ((e - 79) / 65) ** 2, 0.53, 1.08)) * t1(-t, 44, 69) * (1 - t1(f, 0.01, 0.45)) * (1 - r);
    return blend(Pj, oj, X).multiplyScalar((1 - s) * (0.97 + 0.03 * t1(e, 2, 123)));
  }
  let c = blend(11828800, aj, 0.18 + 0.82 * t1(e, 13, 437)), d = sc(n, e - 398, 47, 38) * t1(-t, 68, 86), v = c3((1 - t1(e, 199, 205)) * f, (1 - t1(e, 26, 32)) * r), P = sc(u - 99, e - 475 - (u - 94) * 0.56, 20, 10) * t1(-t, 0, 5) * t1(u, 82, 89), o = sc(u - 39, e - 456, 33, 19) * t1(-t, 38, 54);
  c.lerp(new Color(zj), c3(d, v, P * 0.86));
  let a = sc(u - 15, e - 421 + (u - 15) * 0.25, 7.1, 4.7) * t1(-t, 93, 101), m = (1 - t1(ic(e - 398 - 1.4 * Zr(u * 0.052) + 0.65 * Zr(u * 0.16)), 0.25, 2.1)) * t1(-t, 80, 94) * (1 - t1(u, 36, 43));
  return c.lerp(new Color(4794155), c3(a, m)), c.multiplyScalar((1 - s) * (0.99 - 0.28 * o - 0.11 * sc(u - 39, e - 470, 33, 6) * t1(-t, 35, 65))), c;
}
function skinGeometry(n, e) {
  let f = n ? bullData : rooData, r = new Uint32Array(f.buffer, f.byteOffset, 2), s = r[0], i = r[1], u = new Int16Array(f.buffer, f.byteOffset + 8, s * 3), c = new Uint8Array(f.buffer, f.byteOffset +
  8 + s * 6, 4 * s), d = new Uint16Array(f.buffer, f.byteOffset + 8 + s * 10, i).slice();
  for (let m = 1; m < i; m++) d[m] += d[m - 1];
  let v = new Float32Array(s * 3), P = new Float32Array(s * 3), o = new Uint16Array(s * 4), a = new Float32Array(s * 4), b = new BufferGeometry();
  for (let m = 0; m < s; m++) {
    let X = 4 * m, z = 3 * m, H = u[z] / 32, p = u[z + 1] / 32, h = u[z + 2] / 32, T = ic(H), O = H < 0 ? 4 : 10, y = c[X] / 255, R = c[X + 1] / 255, N = c[X + 2] / 255;
    v[z] = H * e, v[z + 1] = p * e, v[z + 2] = h * e, coatColor(H, p, h, y, R, c[X + 3] / 255, n).toArray(P, z);
    let l = t1(p, n ? 148 : 39, n ? 234 : 104), x = t1(p + (n ? c3(0, -h - 37) * 0.55 : c3(0, -h - 23) * 0.75), n ? 363 : 159, n ? 406 : 207), w = n ? 0 : t1(p, 271, 301) * t1(T, 18, 38);
    if (y > 1e-3) {
      let Z = n ? 1 - t1(p, 233, 288) : t1(-h, 25, 51);
      o.set([1, O, O + 1, 0], X), a.set([(1 - y) * l, y * (1 - Z), y * Z, (1 - y) * (1 - l)], X);
    } else if (R > 1e-3) {
      let Z = n ? 1 - t1(p, 68, 123) : t1(-h, 5, 39), j = n ? 1 - t1(p, 23, 46) : t1(-h, 44, 68);
      o.set([0, O + 2, O + 3, O + 4], X), a.set([1 - R, R * (1 - Z), R * (Z - j), R * j], X);
    } else N > 1e-3 ? (o.set([0, 3, 1, 0], X), a.set([(1 - N) * (1 - l), N, (1 - N) * l, 0], X)) : (o.set([0, 1, 2, O + 5], X), a.set([1 - l, l * (1 - x), x * (1 - w), w], X));
  }
  return b.setAttribute("position", new BufferAttribute(v, 3)), b.setAttribute("color", new BufferAttribute(P, 3)), b.setAttribute("skinIndex", new BufferAttribute(o, 4)), b.setAttribute("skinWeight", new BufferAttribute(a, 4)), b.setIndex(new BufferAttribute(d, 1)), b.computeVertexNormals(), b;
}
function coatShader(n) {
  let t = new Uint8Array(262144), f = 271, r = () => ((f = Math.imul(f, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 256 * 256; i++) t[4 * i] = r() * 255, t[4 * i + 1] = r() * 255, t[4 * i + 3] = 255;
  let s = new DataTexture(t, 256, 256);
  s.wrapS = s.wrapT = RepeatWrapping, s.minFilter = LinearMipmapLinearFilter, s.magFilter = LinearFilter, s.generateMipmaps = true, s.needsUpdate = true, n.onBeforeCompile = (i) => {
    i.uniforms.pile = { value: s }, i.vertexShader = `varying vec3 coatP;varying vec3 coatN;
` + i.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
coatP=position;coatN=normal;`), i.fragmentShader = `uniform sampler2D pile;varying vec3 coatP;varying vec3 coatN;
` + i.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
 vec3 p=coatP*vec3(2.5,.81,2.5);
 p.xz+=.065*sin(14.0*p.y+5.0*p.zx)+.009*cos(41.0*p.y+33.0*p.zx);
 vec3 w=pow(abs(coatN),vec3(4.0)); w/=max(.001,w.x+w.y+w.z);
 vec2 grain=texture2D(pile,p.zy).rg*w.x+texture2D(pile,p.xz).rg*w.y+texture2D(pile,p.xy).rg*w.z;
 float fiber=smoothstep(.025,.15,diffuseColor.g-diffuseColor.b);
 float shade=(grain.r-.5)*.89+(grain.g-.5)*.41;
 diffuseColor.rgb*=1.0+fiber*shade;`).replace("#include <opaque_fragment>", `
 float sheen=pow(1.0-max(0.0,dot(normal,normalize(vViewPosition))),3.0);
 outgoingLight+=diffuseColor.rgb*fiber*sheen*.27;
 #include <opaque_fragment>`);
  };
}
function furGeometry(n) {
  let { position: e, normal: t, color: f, skinIndex: r, skinWeight: s } = n.attributes, i = [], u = [], c = [], d = [], v = [], P = 8069, o = () => ((P = Math.imul(P, 1664525) + 1013904223) >>> 0) / 4294967296, a = new Vector3(), b = new Vector3(), m = new Vector3(), X = new Vector3(), z = new Vector3();
  for (let p = 0; p < e.count; p++) {
    if (f.getY(p) - f.getZ(p) < 0.061 || o() > 0.79) continue;
    a.fromBufferAttribute(e, p), b.fromBufferAttribute(t, p), X.set(a.x * 0.51 + o() * 0.35 - 0.17, -1, a.z * 0.35 + o() * 0.43 - 0.21), X.addScaledVector(b, -b.dot(X)).normalize(), m.crossVectors(b, X).normalize();
    let h = 7e-3 + o() * 0.011, T = 0.81 + o() * 0.56;
    for (let O = 0; O < 3; O++) {
      z.copy(a).addScaledVector(m, (O - 1) * 125e-5).addScaledVector(b, O === 1 ? h * 0.59 : -14e-4), O === 1 && z.addScaledVector(X, h), i.push(z.x, z.y, z.z), v.push(b.x, b.y, b.z), u.push(f.getX(p) * T, f.getY(p) * T, f.getZ(p) * T);
      for (let y = 0; y < 4; y++) c.push(r.array[p * 4 + y]), d.push(s.array[p * 4 + y]);
    }
  }
  let H = new BufferGeometry();
  for (let [p, h] of [["position", i], ["normal", v], ["color", u], ["skinWeight", d]]) H.setAttribute(p, new Float32BufferAttribute(h, p === "skinWeight" ? 4 : 3));
  return H.setAttribute("skinIndex", new Uint16BufferAttribute(c, 4)), H;
}
function bullFace(n, e) {
  for (let f of sides) {
    loft(n, 4402475, [[473, 0, 0, f * 66], [480, 16, 17, f * 71], [492, 15, 15, f * 80], [503, 12, 12, f * 93], [518, 9, 9, f * 101], [530, 8, 8, f * 102], [535, 5, 5, f * 101], [537, 0, 0, f * 100]], (u, c, d) => blend(3153959, 5849405, t1(c, 476, 545) + 0.045 * fs(c * 1.93)), null, 32);
    let r = joint(n, f * 39, 456, -63.7);
    r.rotation.y = -f * 0.48, r.rotation.z = -f * 0.055;
    let s = joint(r);
    e.push(s), oval(s, 16311236, 0, 0, 0, 19, 4.75, 6), oval(s, d0, -1.8, 0, -3.5, 10, 4.42, 3.9), oval(s, 2166542, -1.87, 0.14, -4.3, 6.87, 3.86, 3.6), oval(s, c0, 0.7, 1.6, -7.8, 0.43, 0.39, 0.24), stroke(s, 5846562, 1.16, [[-19, 0.58, -1], [-12, 3.67, -5], [0, 4.08, -7.1], [12, 3.58, -5], [19, 0.21, -1]]),
    stroke(s, 11236672, 1.02, [[-18, -0.78, -0.5], [-8, -4.05, -4.4], [0, -4.57, -5.14], [9, -4.19, -4.36], [18, -0.66, -0.5]]);
    let i = joint(n, f * 38, 477, -64.8);
    i.rotation.y = -f * 0.476, loft(i, 5649182, [[-24, 0.5, 0.7, -2], [-21, 2, 1.9, -1], [-11, 3, 2.6, -2.4], [1, 3, 2.6, -2], [11, 2.6, 2.1, -0.8], [22, 1, 1.4, 3], [25, 0.1, 0.1, 4]], null, (u, c, d) => [f * c, -u, d - 7 + c * c * 55e-4], 20).material.side = DoubleSide;
  }
  let t = [];
  for (let f = -39; f <= 39; f += 3) {
    let r = 398 + 1.4 * Zr(f * 0.052) - 0.65 * Zr(f * 0.16);
    t.push([f, r, -78 - 36 * Math.sqrt(1 - (f / 46) ** 2) + 1]);
  }
  stroke(n, 5057323, 0.92, t);
}
function rooFace(n, e) {
  for (let t of sides) {
    let f = joint(n, t * 21, 246, -36.45);
    f.rotation.set(0.53, -t * 0.35, 0), e.push(f), oval(f, 16776168, 0, 0, 0, 12.2, 13.68, 6.93), oval(f, d0, -t * 1.1, -1.7, -5.15, 8.4, 9.32, 4.08), oval(f, c0, -t * 1.1 - 2.72, 0.89, -8.98, 1.99);
  }
  loft(n, 8925460, [[176, 0, 0, 0, -82], [178, 9, 5, 0, -82], [185, 19, 9, 0, -82], [195, 25, 12, 0, -81], [203, 24, 12, 0, -80], [210, 16, 9, 0, -78], [212, 0, 0, 0, -76]], (t, f) => blend(6889486, 11552541, t1(f, 180, 214)), null, 48);
}
function armSolver(n, e, t, f, r) {
  let s = e.position.clone(), i = new Vector3(...t).multiplyScalar(r).sub(n.position).sub(s).sub(n.parent.position), u = s.length(), c = i.length();
  s.normalize(), i.normalize();
  let d = new Vector3(), v = new Vector3(), P = new Vector3(), o = new Vector3(), a = new Quaternion();
  return (b, m, X) => {
    d.copy(b).multiplyScalar(1 / 0.84).sub(m.position).sub(X.position), d.applyQuaternion(a.copy(X.quaternion).invert()).divide(X.scale).sub(n.position);
    let z = d.length(), H = c3(1, z / (u + c) * 1.004), p = u * H, h = c * H, T = MathUtils.clamp((z * z + p * p - h * h) / (2 * z), -p, p);
    o.copy(d).normalize(), v.set(f, -0.78, 0.16), v.addScaledVector(o, -v.dot(o)).normalize(), P.copy(o).multiplyScalar(T).addScaledVector(v, Math.sqrt(c3(0, p * p - T * T))), n.scale.setScalar(H), n.quaternion.setFromUnitVectors(s, v.copy(P).normalize()), e.quaternion.setFromUnitVectors(i, d.sub(
    P).applyQuaternion(a.copy(n.quaternion).invert()).normalize());
  };
}
export function makeAnimal(n) {
  let e = n === 1, t = e ? 368e-5 : 571e-5, f = new Group(), r = [], s = [], i = [];
  function u(H, p, h, T) {
    let O = place(H, new Bone(), p * t, h * t, T * t);
    return r.push(O), O;
  }
  let c = u(f, 0, 0, 0), d = e ? 177 : 66, v = e ? 383 : 182, P = u(c, 0, d, 0), o = u(P, 0, v - d, 0), a = u(c, 0, 27, 67);
  for (let H of sides) {
    let p = e ? 85 : 48, h = e ? 322 : 154, T = e ? 6 : -4, O = u(P, H * p, h - d, T), y = u(O, H * ((e ? 122 : 73) - p), (e ? 264 : 116) - h, (e ? 8 : -46) - T), R = u(c, H * (e ? 49 : 61), e ? 162 : 35, e ? 8 : 6), N = u(R, H * (e ? 8 : 5), e ? -69 : -5, e ? -4 : -39), l = u(N, H * (e ? 4 : 2), e ?
    -63 : -1, e ? -4 : -23), x = u(o, H * 32, 275 - v, 0), w = armSolver(O, y, e ? [H * 140, 183, -6] : [H * 56, 107, -80], H, t);
    i.push({ upper: O, fore: y, hip: R, knee: N, ankle: l, ear: x, solve: w });
  }
  let b = new MeshStandardMaterial({ vertexColors: true, roughness: e ? 0.91 : 0.81 }), m = place(f, new SkinnedMesh(skinGeometry(e, t), b));
  m.castShadow = true, f.updateMatrixWorld(true), m.bind(new Skeleton(r)), e && (coatShader(b), place(f, new SkinnedMesh(furGeometry(m.geometry), new MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: DoubleSide }))).bind(m.skeleton, m.bindMatrix));
  let X = joint(o, 0, -v * t, 0);
  X.scale.setScalar(t), e ? bullFace(X, s) : rooFace(X, s);
  let z = 0;
  return { root: f, animate(H, p, h, T, O = 0, y, R = 0) {
    z = O ? 0 : MathUtils.damp(z, p, 16, T);
    let N = fs(h * 2.15), l = fs(H) * z, x = vj(1, z), w = e ? 0 : x * (0.066 + 0.054 * Zr(H * 2));
    f.position.set(0, O ? (O === 1 ? 0.717 : 0.78) / 0.84 - (e ? 0.495 : 0.099) : w, O ? 0.25 / 0.84 : 0), P.scale.y = 1 + 55e-4 * N, P.rotation.set(O ? -0.065 : -z * (e ? 0.048 : 0.105), -l * 0.066, l * (e ? 0.032 : 0.051)), o.rotation.set((e ? 0 : -0.045) + 0.02 * N + (O ? 0.065 : 0) + 0.016 * l,
    0.054 * fs(0.85 * h) + l * 0.035, e ? 0.017 * fs(h * 0.73) : 0.063 * Zr(h * 0.93) - l * 0.052), a.rotation.set(O ? -0.53 : -0.025 - 0.076 * N - 0.4 * x, 0.09 * Zr(h * 1.69) + 0.22 * l, 0);
    for (let Z = 0; Z < 2; Z++) {
      let j = sides[Z], { upper: M, fore: L, hip: D, knee: A, ankle: W, ear: G, solve: F } = i[Z];
      s[Z].scale.y = 1 - 0.966 * c3(0, 1 - ic(h % 4.51 - 3.82) * 12), G.rotation.z = j * (0.018 * N + x * 0.086 * Zr(H * 2 - 0.5)), G.rotation.x = 0.035 * N + 0.112 * x * fs(H * 2), M.scale.setScalar(1), M.rotation.set(-j * l * (e ? 0.44 : 0.29), 0, j * (0.014 * N + 0.042 * x)), L.rotation.set(e ?
      0.13 * x : 0, 0, 0);
      let k = j * l, q = c3(0, j * Zr(H)) * x;
      if (D.position.y = (e ? 162 : 35) * t, O) F(y[Z], f, P), D.rotation.set(e ? 1.04 : -0.39, 0, j * (e ? 0.21 : 0.11)), A.rotation.x = e ? -1.04 : -0.5, W.rotation.x = e ? 0 : 0.52;
      else if (e) {
        let E = k * 0.5;
        D.position.y += 0.05 * q - 0.486 * (1 - Zr(E)) + 0.036 * fs(ic(E)) - R, D.rotation.set(E + 0.33 * q, 0, 0), A.rotation.x = -0.72 * q, W.rotation.x = -E + 0.39 * q;
      } else D.position.y += 0.019 * q + 0.044 * x - w * 0.28 - R * 0.5, D.rotation.set(0.064 * k - 0.071 * x, 0, j * 0.117 * x), A.rotation.x = 0.125 * q, W.rotation.x = -0.058 * k;
    }
  } };
}
export const roles = ["奶娃", "牛来", "肥嘟嘟"];
const { sin: uc, cos: a0 } = Math, Oj = 16764471, hj = 7557678;
export function makeFrog() {
  let n = (N) => Uint8Array.from(atob(N), (l) => l.charCodeAt(0)).buffer;
  function e([N, l]) {
    let x = new BufferGeometry();
    return x.setAttribute("position", new BufferAttribute(Float32Array.from(new Int16Array(n(N)), (w) => w / 16e3), 3)), x.setIndex(new BufferAttribute(new Uint16Array(n(l)), 1)), x.computeVertexNormals(), x;
  }
  let t = new Group(), f = e(frogParts[0]), r = f.attributes.position, s = [], i = [], u = [], c = [], d = [];
  function v(N, l, x, w) {
    let Z = place(N, new Bone(), l, x, w);
    return s.push(Z), Z;
  }
  let P = v(t, 0, 0, 0), o = v(P, 0, 0.62, 0), a = v(o, 0, 0.87, 0);
  for (let N of sides) {
    i.push(v(o, N * 0.38, 0.653, 0.033));
    let l = v(P, N * 0.186, 0.568, 0), x = v(l, N * 0.022, -0.248, -0.016);
    u.push(l), d.push(x), c.push(v(x, N * 0.031, -0.245, 0.043));
  }
  let b = [], m = [], X = [], z = new Set(new Uint16Array(n("EQCwALIAswC5ALEAtABgDbUAqAy6ABIAuwBhDaoMyQBWDaUMpwysDLYAuABiDcoAqQwVAM0ApgykDBABqwyuDLcAYw3QAMsADwHMAFcNoQyfDAwBFAGtDP4AZA3RAM8AzgAgAFgNogygDJ4MDQETAa8M/wD9ANQAFgDTAFoNEgEOAVkNowyaDJ0MIQ2yDBUBsAwAAR0AAQHSAF4NWw0RAbUMIA1cDZsMmQycDBsNswwvAbQMsQwhABoBFwFfDUABJA0nDbYMHw1dDZYMmAwcDRoNgQEkAC4BtwxDDRgBGwEWAUkNQQE/ASMNJg0pDbgMHg1fAZUMlwwWDRkNMAF+ATIBLQFEDbkMRg1RDRwBGQFKDewAJwBGASINJQ0oDSsNugwdDV4BlAwXDRUNGA0xATEAfwHyEysBRw1FDbsM7QBaAUIBTg1MDfAAGgBEAUUBLAA0DTYNMg0qDS0NLw04DZIMkwwRDRQNOg3wE4IBgAGEAbwM8RMsASkBSA34AL0M7gBQDUMBNgFNDUsN7wBbAUcBXQGQDGEBMw01DTcNMQ0sDS4NMA05DZEMEg0QDRMNOw3uE+8ThQE5AIMB6BO+DPMT9hMjACgB+QD3AL8M8QBPDTcBKwA1AQYBVQ3QDFwBzwxgAYwMjwzWDOEM5AznDOoM3gzbDNgM1Aw9DQwNDw08DesT7RP4E+oTsAGtAa8B5hPnE8AMMwH0E0wBJQAnAfoAHAD8ANMMCAFSDQUBWQFXATgBAgGoAc0MNADODNIMiwyNDI4M1QziDN8M5QzoDOsM3AzZDA0NCw0ODXwB7BP5E0gB6ROxAeQTwQyuAeAB5RMHFMMMNAH1E/cTSwEqAVQN+wAJAdEMAwEHAR4AWAGRAQYUBBSnATcAzAyTAZQBigyHDNcMPg3gDOMM3QzmDOkM2gwIDQoNewF9AfoTSQEoAIkB4hO1AeMTwgzEDN0BwwEJFAgUywwCFAAU/xNNAVMNCgEfAAQBdgF3AZIBBRQDFMkMpgGlAZUBCxSWAbIBiQyGDIgMCQ15DH4MdAyDDG8MBw0wAHoBhgH7E0oBigHCAToAtAEKFMUM3gHHDEIAxAGfAY4BARRPAVQBVQELAYgBeAGQAWcBUwHKDKkBpAE9AKoBowGsAYUMPw2CDAUNeAxzDH0Mbgx5AYcB/RMyAPwTjAGzAT4AqwGgAcgMxgzfAcYBngGPAU4BUAEqAFYBjQFmAWIBUgG2AbcBwQE4AKIBgQyEDAYNBA18DHcMcgxlAYsB/hMzAMUBoQE2ALkBQg26ASkAUQFjAS0AOwCADEANAg17DHYMcQxkAbgBfwwDDXoMdQxBDdQB2QHVAR0UvBS+FL8UwBS9FMUU0CDBFBggGiDGFNEgxxQeFNUUxiAVIBcgGSAcIMIU0iDWFMQUIRTZFBYgFCAcFRsgGxUeIMMU0yDcFNcU2BTHIBEgDyAYFSAVHSAsFAoV1CDdFNsU2hTIIBIgECAOIBkVHxUfIAsVGhUeFQkV4BQiFN8UyiDJIBMgCiANIJEgIRUiICAgKRQMFZAgHRUlIA0V3hTOIMsgzCALIAkgDCCLICMgJCA7FSEgLRQmFZQgjyCXICYgIxXPIEwVzSAGIAggjCCKIDAUjRUnIDoVsyAiFSQVJxW5IJMgliCOIJkgKCBNFUsVaxUFIAcghiCJIDkVPBU+FYoVKSC0ILYgJRUoFcEguiD4FJIglSCYII0gmyAqIDMUUhVqFQQghyCFIIggNxW3ID0VPRRiJ4sVKyC1IPkUThW8IL4gZhX8FCYUpCCmIKIgmiCoIJ0gnyBQFVEVOBQCIAMggSCEIKogOBU1FbggYCeOFZAVjBVhJywgLSAEFfoUTxW7IL0gwCBCFfsUoyClIKcgoSCcIKkgniCgIFMVZxVpFQAgbRUBIIIggCCDIKsgYycvFDQVBRVeJ18nkRVYJ48VRRRmJy4gLyADFf0UNxQSFcUgvyBDFUEVUSBUIFcgWiBOIEsgSCBEIEAgPyBoFWwV/B//H0YgrSB8IH8grCBkJz8VMRQzFQYVKBRbJ10naCdaJ1YnVye8FbkVuxVYFTAgQyAIFRQVYxVlFREVDhXCIEQVUiBPIFUgWCBbIEwgSSBFIEIgtBU9ID4gQBT7H/0f/h99IHsgfiBlJ2cnQBU2FcQgBxWIFVwnaSdUFVknVCdVJ3cnvRUxILoV7BVXFTMgQSAVFQ8VZBV2J50VKhQTFXQnUCBTIE0gViBZIEogRyBDFLMVPCCgFZ8V+h/3H64geCB6IHAncidvJ8MgFhWJFYcVaidVFTQUlRXBFVMneSd4J1InMiA0IOkVzxVZFTsgKxQQFYIVgxV1J54VcyfpH+4f5B/zH98f+B+hFbIVsRU5IKIVvhV7J/kf9h95IHcgcSdbFWAVFxWSFTwUhhVrJ1YVlhXAFUYUeierFZoVzhXqFTUgNyBOFNAVYRWUFYQVcxWcFV8V6B/jH+0f3h/yH7AVOiC1FUkUuBW2Fa8V9R+vIHUgWhVcFTYUkxU+FIUVbSdsJ5gVtxW/FawVqhWbFUoU6xU2IDgg0hViFZkVchVuFV4V7B/nH+If8R/NFcIVwxVEFK4V9B92IHQgNRRdFZcVcRVuJz8UrRXRFUIUsiDFFcYVbxU5FPAf6x/mH+EfRxSwIHIgcBXEFe8f6h/lH3MgsSDlFeAV4RU="))), H = (N, l, x) => MathUtils.smoothstep(N, l, x);
  for (let N = 0; N < r.count; N++) {
    let l = r.getX(N), x = r.getY(N), w = r.getZ(N), Z = Math.abs(l), j = l > 0 ? 7 : 3, M = x < 0.928 ? z.has(N) ? 1 : 0 : H(Z, 0.408, 0.466) * (1 - H(x, 1.01, 1.366)), L = (1 - H(x, 0.461, 0.678)) * H(Z, 0.01, 0.11) * (1 - M), D = 1 - H(x, 0.246, 0.404), A = 1 - H(x, 0.071, 0.147);
    if (L > 0) b.push(1, j + 1, j + 2, j + 3), m.push(1 - L, L * (1 - D), L * (D - A), L * A);
    else {
      let G = H(x, 1.435, 1.629);
      b.push(1, j, 2, 0), m.push(1 - M - G, M, G, 0);
    }
    let W = Math.max(1 - H(x, 0.107, 0.183), M * (1 - H(x, 0.677, 0.768)));
    X.push(...blend(Oj, hj, W).toArray());
  }
  f.setAttribute("skinIndex", new Uint16BufferAttribute(b, 4)), f.setAttribute("skinWeight", new Float32BufferAttribute(m, 4)), f.setAttribute("color", new Float32BufferAttribute(X, 3));
  let p = new MeshStandardMaterial({ vertexColors: true, roughness: 0.69 });
  p.onBeforeCompile = (N) => {
    N.vertexShader = `varying vec3 rest;
` + N.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
rest = position;`), N.fragmentShader = `varying vec3 rest;
` + N.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
 float belly = length((rest.xy-vec2(0.,1.045))/vec2(.386,.29));
 float rim = max(.006,fwidth(belly)*.65);
 if(rest.z<-.12) diffuseColor.rgb=mix(vec3(1.,.831,.578),diffuseColor.rgb,smoothstep(1.-rim,1.+rim,belly));`);
  };
  let h = place(t, new SkinnedMesh(f, p));
  h.castShadow = true, t.updateMatrixWorld(true), h.bind(new Skeleton(s));
  let T = joint(a, 0, -1.49, 0), O = joint(T, 0, 1.822, 0);
  function y(N) {
    let l = e(N), x = l.attributes.position;
    for (let w = 0; w < x.count; w++) x.setX(w, x.getX(w) + Math.sign(x.getX(w)) * 0.017);
    return l;
  }
  mesh(O, y(frogParts[1]), 9876563, 0, -1.822, -0.036), mesh(O, y(frogParts[2]), new MeshStandardMaterial({ color: 1511190, roughness: 0.35 }), 0, -1.822, -0.039);
  for (let N of sides) glints(O, N * 0.131 - 5e-3, 0.01, -0.222, 6e-3);
  stroke(T, 5515287, 45e-4, [[-0.08, 1.73, -0.218], [-0.042, 1.723, -0.239], [0, 1.722, -0.245], [0.042, 1.723, -0.239], [0.08, 1.73, -0.218]]);
  let R = 0;
  return { root: t, animate(N, l, x, w, Z = 0, j) {
    R = MathUtils.damp(R, l, 15, w);
    let M = uc(N) * R, L = uc(x * 2.35);
    t.position.set(0, Z ? (Z === 1 ? 0.717 : 0.78) / 0.84 - 0.48 : 0, Z ? 0.25 / 0.84 : 0), o.scale.y = 1 + 4e-3 * L, o.rotation.set(-R * 0.046, -M * 0.08, M * 0.03), a.rotation.y = 0.05 * uc(x * 0.9) + M * 0.055, O.scale.y = 1 - 0.97 * Math.max(0, 1 - Math.abs(x % 4.31 - 3.74) * 11);
    for (let D = 0; D < 2; D++) {
      let A = sides[D], W = Math.max(0, A * a0(N)) * R;
      if (i[D].scale.setScalar(1), i[D].rotation.set(-A * M * 0.4, 0, A * (L * 0.012 + 0.057 * R)), u[D].rotation.x = A * M * 0.53 + 0.35 * W, d[D].rotation.x = -W * 0.79, c[D].rotation.x = -A * M * 0.41 + 0.39 * W, Z) {
        reachGrip(i[D], t, j[D], A * 0.106, -0.619, -0.114), u[D].rotation.x = 0.96, d[D].rotation.x = -0.99, c[D].rotation.x = 0.03, u[D].position.y = 0.568;
        continue;
      }
      let G = A * M * 0.53;
      u[D].position.y = 0.568 + 0.052 * W - 0.492 * (1 - a0(G)) - 0.038 * Math.abs(uc(N)) * Math.min(1, R) + 0.043 * uc(G);
    }
  } };
}
