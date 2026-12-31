/* p13k-fx-wonderland v1 | Wonderland Engine particle runtime for P13K effects | MIT */
import { Component, MeshAttribute, MeshIndexType, ParticleEffectComponent, Property } from '@wonderlandengine/api';
function p13kDecode(encoded){if(!encoded.startsWith("P13K1|")||encoded.length>262144)throw Error("Invalid P13K1 string");let boundary=encoded.lastIndexOf("|"),textures=encoded.slice(6,boundary).split("~"),emitters=encoded.slice(boundary+1).split("~"),output=[textures.length];for(const texture of textures){let [header,...layers]=texture.split("|"),match=/^K(32|64|128)\.(\d+)$/.exec(header);if(!match)throw Error("Invalid texture");let packed=[+match[1],+match[2],layers.length];for(const layer of layers){let hash=layer.indexOf("#"),values=(hash<0?layer:layer.slice(0,hash)).split(".").map(Number);packed.push(...values);if(values[0]===8){let formula=decodeURIComponent(layer.slice(hash+1));packed.push(formula.length);for(let index=0;index<formula.length;index++)packed.push(formula.charCodeAt(index))}}output.push(packed.length,...packed)}output.push(emitters.length);for(const emitter of emitters){let packed=emitter.split(".").map(Number);output.push(packed.length,...packed)}return output}
function p13kTx(s){let p=s.split("|"),m=p[0].match(/K(\d+)\.(\d+)/),S=+m[1],W=+m[2],c=document.createElement("canvas");c.width=c.height=S;let x=c.getContext("2d"),I=x.createImageData(S,S),D=I.data;function h(a,b,d){let h=Math.sin(a*127.1+b*311.7+d*74.7)*43758.5453;return h-Math.floor(h)}function n(a,b,d){let e=Math.floor(a),f=Math.floor(b),g=a-e,i=b-f,u=g*g*(3-2*g),v=i*i*(3-2*i),A=h(e,f,d),B=h(e+1,f,d),C=h(e,f+1,d),E=h(e+1,f+1,d);return A+(B-A)*u+(C-A)*v+(A-B-C+E)*u*v}function F(a,b,d){return n(a,b,d)*.55+n(a*2.13+7,b*2.13+3,d)*.28+n(a*4.4+13,b*4.4+9,d)*.17}for(let j=0;j<S;j++)for(let i=0;i<S;i++){let u=(i+.5)/S,v=(j+.5)/S,X=u*2-1,Y=v*2-1,d=Math.sqrt(X*X+Y*Y),r=Math.atan2(Y,X),A2=0;for(let L=1;L<p.length;L++){let s2=p[L],H=s2.indexOf("#"),q=(H>=0?s2.slice(0,H):s2).split(".").map(Number),f=H>=0?decodeURIComponent(s2.slice(H+1)):"",t=q[0],a=q[1]/100,b=q[2]/100,C2=q[3]/100,e=q[4]/100,k=q[5],o=q[6]/100,V=0;if(t==0)V=Math.pow(Math.max(0,1-d/1.05),.6+b*5)+(C2>.01?Math.exp(-d*d*22)*C2:0);else if(t==1){let z=.04+a*.5;V=Math.min(1,Math.exp(-d*d/(z*z)*1.4)*(.55+b*4.95)+Math.exp(-d*(.8+C2*6))*.85)}else if(t==2){let z=.08+a*.8,y2=.015+b*.3,w=.2+C2*5;V=Math.exp(-(d-z)*(d-z)/(y2*y2)*w);if(e>.5){let R2=z*.55;V=Math.max(V,Math.exp(-(d-R2)*(d-R2)/(y2*y2*.6))*.8)}}else if(t==3){let z=Math.max(2,Math.round(2+a*10)),y2=1+b*7,w=.02+C2*.35;V=Math.min(1,Math.pow(Math.abs(Math.cos((r+d*e*2.4)*z*.5)),1.6+y2*2.2)*Math.exp(-d*y2)*1.15+Math.exp(-d*d/(w*w+1e-4))*.9)}else if(t==4){let z=1+a*5,y2=.4+b*2.4,w=.4+C2*2.2,N=F((u-.5)*z*3+11+W*.37+e*3.1,(v-.5)*z*3+7-W*.23,W+e*17);V=Math.max(0,Math.min(1,((N-.32)*y2+.5)))*Math.max(0,1-Math.pow(d/1.02,w*1.6))*1.25}else if(t==5){let g=n(u*S/(1+b*9),v*S/(1+b*9),W*3+L*13);V=Math.max(0,Math.min(1,Math.exp(-d*d*2.2)*(1-a*.7)+Math.max(0,Math.min(1,(g-.5)*(.3+C2*2)+.5))*a*Math.exp(-d*d*2.2)*1.6))}else if(t==6){let z=a*6.2832,y2=.25+b*1.5,w=.02+C2*.3,G=Math.cos(-z),Q=Math.sin(-z),J=X*G-Y*Q,K=X*Q+Y*G;V=Math.exp(-J*J/(y2*y2)*2.2)*Math.exp(-K*K/(w*w)*2.2)+(e>.01?Math.exp(-d*d*6)*e*.8:0)}else if(t==7){let z=1-a*.95;V=Math.max(0,Math.min(1,(z-Math.max(Math.abs(X),Math.abs(Y)))/Math.max(.015,.25-b*.22)));if(C2>.02)V*=1-Math.max(0,Math.min(1,(C2*.7-Math.max(Math.abs(X),Math.abs(Y)))/.06))*.9}else if(t==8){try{V=Math.max(0,Math.min(1,Function("d","x","y","r","u","v","a","b","c","e","S","M","return("+f+")")(d,X,Y,r<0?r+6.283:r,u,v,a,b,C2,e,W,Math)||0))}catch(_){}}V*=o;if(k==2)A2*=1-V;else A2=k==1?Math.min(1,A2+V):Math.max(A2,V)}let o2=(j*S+i)*4;D[o2]=D[o2+1]=D[o2+2]=255;D[o2+3]=Math.max(0,Math.min(1,A2))*255}x.putImageData(I,0,0);return c}
function hexToVec3(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16) || 0;
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
function sampleCurve(points, t) {
  if (points.length < 2) return 1;
  if (t <= points[0]) return points[1];
  for (let i = 0; i < points.length - 2; i += 2) {
    const t0 = points[i];
    const t1 = points[i + 2];
    if (t >= t0 && t <= t1) {
      const k = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
      return points[i + 1] + (points[i + 3] - points[i + 1]) * (k * k * (3 - 2 * k));
    }
  }
  return points[points.length - 1];
}
function mix(a, b, k) {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
function readEmitterArray(a) {
  let q = 0;
  const int = () => a[q++] || 0;
  const num = () => (a[q++] || 0) / 100;
  const rgb = () => [int() / 255, int() / 255, int() / 255];
  const curve = () => {
    const out = [];
    for (let n = int(); n > 0; n--) out.push(num(), num());
    return out;
  };
  const tex = int();
  const count = int();
  return {
    tex,
    enabled: count >= 0,
    num: Math.abs(count),
    rate: num(),
    life: num(),
    lifeRand: num(),
    shape: int(),
    sx: num(),
    sy: num(),
    sz: num(),
    px: num(),
    py: num(),
    pz: num(),
    dx: num(),
    dy: num(),
    dz: num(),
    spread: num(),
    speed: num(),
    speedRand: num(),
    gravity: num(),
    drag: num(),
    turb: num(),
    turbFreq: num(),
    s0: num(),
    s1: num(),
    sizeRand: num(),
    spin: num(),
    spinRand: num(),
    colA: rgb(),
    colB: rgb(),
    colC: rgb(),
    intensity: num(),
    blend: int(),
    loop: int() === 1,
    prewarm: int() === 1,
    burst: int(),
    stretch: num(),
    depthWrite: int() === 1,
    localSpace: int() === 1,
    alpha: curve(),
    size: curve()
  };
}
function readTextureArray(a) {
  let q = 2;
  let out = "K" + a[0] + "." + a[1];
  for (let n = a[q++] || 0; n > 0; n--) {
    const type = a[q];
    out += "|" + a.slice(q, q + 7).join(".");
    q += 7;
    if (type === 8) {
      const length = a[q++] || 0;
      out += "#" + encodeURIComponent(String.fromCharCode(...a.slice(q, q + length)));
      q += length;
    }
  }
  return out;
}
function readSystemArray(a) {
  let p = 0;
  const chunks = () => {
    const out = [];
    for (let n = a[p++] || 0; n > 0; n--) {
      const length = a[p++] || 0;
      out.push(a.slice(p, p + length));
      p += length;
    }
    return out;
  };
  const textures = chunks().map(readTextureArray);
  return { textures, emitters: chunks().map(readEmitterArray) };
}
function readSystemJson(system) {
  if (!system || !Array.isArray(system.textures) || !Array.isArray(system.emitters))
    throw Error("Invalid particle system: expected a P13K1 string, a number array or a system JSON object");
  const q = (value) => Math.round((value || 0) * 100);
  return {
    textures: system.textures.map(
      (texture) => "K" + texture.size + "." + texture.seed + texture.layers.map(
        (layer) => "|" + [
          layer.type,
          q(layer.a),
          q(layer.b),
          q(layer.c),
          q(layer.d),
          layer.blend,
          q(layer.opacity)
        ].join(".") + (layer.type === 8 ? "#" + encodeURIComponent(layer.formula || "") : "")
      ).join("")
    ),
    emitters: system.emitters.map(
      (emitter) => ({
        ...emitter,
        enabled: emitter.enabled !== false,
        colA: hexToVec3(emitter.colA),
        colB: hexToVec3(emitter.colB),
        colC: hexToVec3(emitter.colC)
      })
    )
  };
}
function readSystem(effect, decode) {
  if (typeof effect === "string") return readSystemArray(decode(effect));
  if (Array.isArray(effect)) return readSystemArray(effect);
  return readSystemJson(effect);
}
function burstCount(e) {
  if (e.burst > 0) return Math.min(e.burst, e.num);
  return e.loop ? 0 : Math.min(e.num, 60);
}
function spawnOffset(e, random) {
  const range = (extent) => (random() * 2 - 1) * extent;
  if (e.shape === 1) {
    const u = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const radius = Math.cbrt(random()) * Math.max(1e-3, e.sx);
    return [
      s * Math.cos(angle) * radius,
      u * radius * (e.sy / Math.max(1e-3, e.sx)),
      s * Math.sin(angle) * radius
    ];
  }
  if (e.shape === 2) return [range(e.sx), range(e.sy), range(e.sz)];
  if (e.shape === 3) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * Math.max(1e-3, e.sx);
    return [Math.cos(angle) * radius, range(e.sy) * 0.2, Math.sin(angle) * radius];
  }
  if (e.shape === 4) return [range(0.05), range(0.02), range(0.05)];
  return [0, 0, 0];
}
function spawnDirection(e, random) {
  if (e.spread >= 179) {
    const u = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    return [s * Math.cos(angle), u, s * Math.sin(angle)];
  }
  const length = Math.hypot(e.dx, e.dy, e.dz) || 1;
  const b = [e.dx / length, e.dy / length, e.dz / length];
  const up = Math.abs(b[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let t1 = [b[1] * up[2] - b[2] * up[1], b[2] * up[0] - b[0] * up[2], b[0] * up[1] - b[1] * up[0]];
  const t1Length = Math.hypot(t1[0], t1[1], t1[2]) || 1;
  t1 = [t1[0] / t1Length, t1[1] / t1Length, t1[2] / t1Length];
  const t2 = [b[1] * t1[2] - b[2] * t1[1], b[2] * t1[0] - b[0] * t1[2], b[0] * t1[1] - b[1] * t1[0]];
  const maxAngle = e.spread * Math.PI / 180;
  const k = Math.tan(Math.acos(1 - random() * (1 - Math.cos(maxAngle))));
  const around = random() * Math.PI * 2;
  const cos = Math.cos(around) * k;
  const sin = Math.sin(around) * k;
  const v = [
    b[0] + t1[0] * cos + t2[0] * sin,
    b[1] + t1[1] * cos + t2[1] * sin,
    b[2] + t1[2] * cos + t2[2] * sin
  ];
  const vLength = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / vLength, v[1] / vLength, v[2] / vLength];
}
const PREWARM_STEP = 1 / 30;
const MAX_PREWARM_STEPS = 300;
const MAX_STEP = 0.1;
const MAX_INTENSITY = 2.6;
const LOCAL_FRAME = { position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: 1 };
function rotate(q, v) {
  const [x, y, z, w] = [q[0], q[1], q[2], q[3]];
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}
function relativeRotation(parent, world) {
  const [ax, ay, az, aw] = [-parent[0], -parent[1], -parent[2], parent[3]];
  const [bx, by, bz, bw] = [world[0], world[1], world[2], world[3]];
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz
  ];
}
function createSim(emitter) {
  const capacity = Math.max(1, emitter.num);
  return {
    emitter,
    burst: burstCount(emitter),
    particles: [],
    emitting: false,
    pending: 0,
    time: 0,
    transforms: new Float32Array(capacity * 8),
    scalings: new Float32Array(capacity * 3),
    colors: new Float32Array(capacity * 4)
  };
}
function spawn(sim, frame, random) {
  const e = sim.emitter;
  const jitter = (amount) => 1 + (random() * 2 - 1) * amount;
  const offset = rotate(frame.rotation, spawnOffset(e, random));
  const direction = rotate(frame.rotation, spawnDirection(e, random));
  const speed = e.speed * jitter(e.speedRand) * frame.scale;
  sim.particles.push({
    x: frame.position[0] + offset[0] * frame.scale,
    y: frame.position[1] + offset[1] * frame.scale,
    z: frame.position[2] + offset[2] * frame.scale,
    vx: direction[0] * speed,
    vy: direction[1] * speed,
    vz: direction[2] * speed,
    life: 0,
    max: Math.max(0.05, e.life * jitter(e.lifeRand)),
    size: jitter(e.sizeRand * 0.5) * frame.scale,
    rot: random() * Math.PI * 2,
    spin: e.spin * Math.PI / 180 * jitter(e.spinRand),
    seed: random(),
    depth: 0
  });
}
function startSim(sim, frame, random) {
  const { emitter: e, burst } = sim;
  const wasEmitting = sim.emitting;
  sim.emitting = true;
  if (burst) {
    const overflow = sim.particles.length + burst - Math.max(1, e.num);
    if (overflow > 0) sim.particles.splice(0, overflow);
    for (let i = 0; i < burst; i++) spawn(sim, frame, random);
  } else if (e.prewarm && !wasEmitting && !sim.particles.length) {
    const steps = Math.min(MAX_PREWARM_STEPS, Math.ceil(Math.max(0.05, e.life) / PREWARM_STEP));
    for (let i = 0; i < steps; i++) stepSim(sim, PREWARM_STEP, frame, random);
  }
}
function stepSim(sim, seconds, frame, random) {
  const e = sim.emitter;
  const dt = Math.min(MAX_STEP, Math.max(0, seconds));
  if (!dt) return;
  sim.time += dt;
  if (sim.emitting && !sim.burst) {
    sim.pending += dt * e.rate;
    let count = Math.floor(sim.pending);
    sim.pending -= count;
    for (; count > 0 && sim.particles.length < Math.max(1, e.num); count--) spawn(sim, frame, random);
  }
  const { scale } = frame;
  const drag = Math.max(0, 1 - e.drag * dt);
  const push = e.turb * dt * scale;
  const frequency = e.turbFreq / scale;
  let alive = 0;
  for (const p of sim.particles) {
    p.life += dt;
    if (p.life >= p.max) continue;
    p.vy += e.gravity * dt * scale;
    p.vx *= drag;
    p.vy *= drag;
    p.vz *= drag;
    if (e.turb > 0.01) {
      const t = sim.time * 2 + p.seed * 20;
      p.vx += Math.sin(p.y * frequency + t) * push;
      p.vy += Math.sin(p.z * frequency + t * 1.3) * push * 0.7;
      p.vz += Math.cos(p.x * frequency + t * 0.7) * push;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.rot += p.spin * dt;
    sim.particles[alive++] = p;
  }
  sim.particles.length = alive;
}
function writeSim(sim, view) {
  const { emitter: e, particles, transforms, scalings, colors } = sim;
  const additive = e.blend === 1;
  if (!additive) {
    const back = rotate(view, [0, 0, 1]);
    for (const p of particles) p.depth = p.x * back[0] + p.y * back[1] + p.z * back[2];
  }
  const drawn = additive ? particles : particles.slice().sort((a, b) => a.depth - b.depth);
  const intensity = Math.min(MAX_INTENSITY, e.intensity);
  const [vx, vy, vz, vw] = [view[0], view[1], view[2], view[3]];
  for (let i = 0; i < drawn.length; i++) {
    const p = drawn[i];
    const t = p.life / p.max;
    const s = Math.sin(-p.rot / 2);
    const c = Math.cos(-p.rot / 2);
    const qx = vx * c + vy * s;
    const qy = vy * c - vx * s;
    const qz = vz * c + vw * s;
    const qw = vw * c - vz * s;
    const o = i * 8;
    transforms[o] = qx;
    transforms[o + 1] = qy;
    transforms[o + 2] = qz;
    transforms[o + 3] = qw;
    transforms[o + 4] = 0.5 * (p.x * qw + p.y * qz - p.z * qy);
    transforms[o + 5] = 0.5 * (p.y * qw + p.z * qx - p.x * qz);
    transforms[o + 6] = 0.5 * (p.z * qw + p.x * qy - p.y * qx);
    transforms[o + 7] = -0.5 * (p.x * qx + p.y * qy + p.z * qz);
    const size = ((e.s0 + (e.s1 - e.s0) * t) * (0.4 + 0.6 * sampleCurve(e.size, t)) + 1e-3) * p.size * (1 + e.stretch * 0.5);
    scalings[i * 3] = scalings[i * 3 + 1] = scalings[i * 3 + 2] = size;
    const color = t < 0.5 ? mix(e.colA, e.colB, t * 2) : mix(e.colB, e.colC, (t - 0.5) * 2);
    for (let channel = 0; channel < 3; channel++) colors[i * 4 + channel] = Math.min(1, color[channel] * intensity);
    const alpha = sampleCurve(e.alpha, t) * (additive ? 1.1 : 1);
    colors[i * 4 + 3] = Math.min(1, Math.max(0, alpha));
  }
  return drawn.length;
}
const ALPHA_PIPELINE = "P13K Alpha";
const ADDITIVE_PIPELINE = "P13K Additive";
const spareMaterials = /* @__PURE__ */ new WeakMap();
function sparesFor(engine, pipeline) {
  let byPipeline = spareMaterials.get(engine.materials);
  if (!byPipeline) spareMaterials.set(engine.materials, byPipeline = /* @__PURE__ */ new Map());
  let spares = byPipeline.get(pipeline);
  if (!spares) byPipeline.set(pipeline, spares = []);
  return spares;
}
function takeMaterial(engine, pipeline, source) {
  const name = source ? source.pipeline : pipeline;
  const spares = sparesFor(engine, name);
  let material = spares.pop() ?? null;
  if (!material && source) material = source.clone();
  if (!material) {
    let Template;
    try {
      Template = engine.materials.getTemplate(name);
    } catch {
      throw Error(
        `p13k: pipeline "${name}" not found. Add it to the project with a material that uses it, or pass a material.`
      );
    }
    material = new Template();
  }
  const taken = material;
  const giveBack = () => void spares.push(taken);
  if (!taken.hasParameter("flatTexture") || !taken.hasParameter("color")) {
    giveBack();
    throw Error(`p13k: pipeline "${name}" must use the Flat shader with the TEXTURED feature.`);
  }
  taken.color = [1, 1, 1, 1];
  return { material: taken, giveBack };
}
function createQuad(engine) {
  const mesh = engine.meshes.create({
    vertexCount: 4,
    indexData: [0, 1, 2, 0, 2, 3],
    indexType: MeshIndexType.UnsignedShort
  });
  mesh.attribute(MeshAttribute.Position)?.set(0, [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
  mesh.attribute(MeshAttribute.TextureCoordinate)?.set(0, [0, 0, 1, 0, 1, 1, 0, 1]);
  mesh.attribute(MeshAttribute.Color)?.set(0, new Array(16).fill(1));
  mesh.update();
  return mesh;
}
function createEffect(engine, source, object, options) {
  const system = readSystem(source, p13kDecode);
  const scene = object.scene;
  const textures = [];
  const layers = [];
  const objects = [];
  const effects = [];
  const materials = [];
  let quad = null;
  let disposed = false;
  const textureFor = (index) => {
    const i = index % system.textures.length;
    return textures[i] ??= options.createTexture ? options.createTexture(system.textures[i], i, engine) : engine.textures.create(p13kTx(system.textures[i]));
  };
  const frameFor = (layer) => {
    if (layer.sim.emitter.localSpace) return LOCAL_FRAME;
    return {
      position: layer.node.getPositionWorld(),
      rotation: layer.node.getRotationWorld(),
      // Effects scale uniformly; the floor avoids dividing by zero.
      scale: Math.max(1e-6, Math.abs(layer.node.getScalingWorld()[0]))
    };
  };
  const draw = (layer) => {
    const view = scene.mainView ?? scene.activeViews[0];
    if (!view) return;
    const camera = view.object.getRotationWorld();
    const count = writeSim(
      layer.sim,
      layer.sim.emitter.localSpace ? relativeRotation(layer.node.getRotationWorld(), camera) : camera
    );
    if (!count && !layer.drawn) return;
    if (count) {
      const { transforms, scalings, colors } = layer.sim;
      layer.component.transforms.set(0, transforms.subarray(0, count * 8));
      layer.component.scalings.set(0, scalings.subarray(0, count * 3));
      layer.component.colors.set(0, colors.subarray(0, count * 4));
    }
    layer.component.update(count);
    layer.drawn = count;
  };
  const handle = {
    object,
    nodes: [],
    textures: [],
    get aliveCount() {
      return layers.reduce((total, layer) => total + layer.sim.particles.length, 0);
    },
    start() {
      for (const layer of layers) startSim(layer.sim, frameFor(layer), Math.random);
    },
    stop() {
      for (const layer of layers) layer.sim.emitting = false;
    },
    step(seconds) {
      for (const layer of layers) {
        stepSim(layer.sim, seconds, frameFor(layer), Math.random);
        draw(layer);
      }
    },
    setVisible(visible) {
      for (const layer of layers) if (!layer.component.isDestroyed) layer.component.active = visible;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const created of objects) if (!created.isDestroyed) created.destroy();
      for (const effect of effects) effect.destroy();
      for (const material of materials) material.giveBack();
      quad?.destroy();
      for (const texture of handle.textures) texture.destroy();
      layers.length = handle.nodes.length = handle.textures.length = 0;
    }
  };
  try {
    for (const emitter of system.emitters) {
      if (!emitter.enabled) continue;
      quad ??= createQuad(engine);
      const additive = emitter.blend === 1;
      const taken = takeMaterial(
        engine,
        additive ? ADDITIVE_PIPELINE : ALPHA_PIPELINE,
        additive ? options.additiveMaterial : options.alphaMaterial
      );
      materials.push(taken);
      const { material } = taken;
      material.flatTexture = textureFor(emitter.tex);
      const node = scene.addObject(object);
      objects.push(node);
      node.setPositionLocal([emitter.px, emitter.py, emitter.pz]);
      const drawObject = emitter.localSpace ? node : scene.addObject(null);
      if (drawObject !== node) objects.push(drawObject);
      const effect = engine.particleEffects.create({
        maxCount: Math.max(1, emitter.num),
        mesh: quad,
        material,
        colors: true,
        instanceData: false
      });
      effects.push(effect);
      const component = drawObject.addComponent(ParticleEffectComponent, { particleEffect: effect });
      layers.push({ sim: createSim(emitter), node, drawObject, component, drawn: 0 });
      handle.nodes.push(node);
    }
  } catch (error) {
    handle.textures = textures.filter((texture) => Boolean(texture));
    handle.dispose();
    throw error;
  }
  handle.textures = textures.filter((texture) => Boolean(texture));
  return handle;
}
class P13kParticles extends Component {
  static TypeName = "p13k-particles";
  static Properties = {
    effect: Property.string(""),
    alphaMaterial: Property.material(),
    additiveMaterial: Property.material(),
    autoStart: Property.bool(true)
  };
  /** The running effect, or null while nothing is loaded. */
  get handle() {
    return this._running ?? null;
  }
  start() {
    if (this.effect) this.load(this.effect).catch((error) => console.error("p13k-particles:", error));
  }
  /** Loads a P13K1 string, JSON text or the URL of a JSON file, replacing the current effect. */
  async load(effect) {
    const text = effect.trim();
    const load = this._loads = (this._loads || 0) + 1;
    let source = text;
    if (text.startsWith("{") || text.startsWith("[")) source = JSON.parse(text);
    else if (!text.startsWith("P13K1|")) {
      const response = await fetch(text);
      if (!response.ok) throw Error(`could not load "${text}" (HTTP ${response.status})`);
      source = await response.json();
      if (this.isDestroyed || load !== this._loads) return null;
    }
    return this.play(source, {}, this.autoStart);
  }
  /** Replaces the current effect with an effect string, number array or system object. */
  play(effect, options = {}, autoStart = true) {
    this._loads = (this._loads || 0) + 1;
    this._running?.dispose();
    this._running = null;
    const running = createEffect(this.engine, effect, this.object, {
      alphaMaterial: this.alphaMaterial,
      additiveMaterial: this.additiveMaterial,
      ...options
    });
    this._running = running;
    if (autoStart) running.start();
    return running;
  }
  update(dt) {
    this._running?.step(dt);
  }
  onActivate() {
    this._running?.setVisible(true);
  }
  onDeactivate() {
    this._running?.setVisible(false);
  }
  onDestroy() {
    this._loads = (this._loads || 0) + 1;
    this._running?.dispose();
    this._running = null;
  }
}
function p13kFxWonderland(engine, effect, parent, options = {}) {
  if (!engine.isRegistered(P13kParticles)) engine.registerComponent(P13kParticles);
  const object = engine.scene.addObject(parent ?? null);
  try {
    const handle = object.addComponent(P13kParticles).play(effect, options);
    return Object.create(handle, {
      dispose: {
        value: () => {
          handle.dispose();
          if (!object.isDestroyed) object.destroy();
        }
      }
    });
  } catch (error) {
    object.destroy();
    throw error;
  }
}
export { P13kParticles, p13kFxWonderland, p13kTx, p13kDecode };
