import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { arena } from "./arena";
export function world(
  enter: () => void,
  collect: () => void,
  sound: (n: number) => void,
  end: (win: boolean, i: number) => void,
) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.1, 180);
  const renderer = new T.WebGLRenderer({ antialias: true });
  document.querySelector("main")!.append(renderer.domElement);
  let seed = 57;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pi = Math.PI;
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { night: { value: 0 } },
    vertexShader:
      "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;uniform float night;
void main(){vec3 d=normalize(v);float h=smoothstep(-.19,.25,d.y);
vec3 c=mix(vec3(1.,.69,.52),vec3(.25,.29,.72),h);
c=mix(c,mix(vec3(.4,.24,.69),vec3(.025,.045,.19),h),night);
float r=distance(d,normalize(vec3(.46,.022,-1.)));
c+=vec3(.55,.29,.08)*exp(-6.*r)+vec3(.5,.6,.52)*(1.-smoothstep(.068,.07,r));
gl_FragColor=vec4(c,1.);}`,
  });
  scene.add(new T.Mesh(new T.SphereGeometry(120, 48, 28), sky));
  const fog = (scene.fog = new T.FogExp2(0xffc6ba, 0.018));
  scene.add(new T.HemisphereLight(0xfff6ff, 0xa498d5, 1.55));
  const sun = new T.DirectionalLight(0xffdec2, 2);
  sun.position.set(6, 9, 3);
  scene.add(sun);
  const land = new T.Group(),
    hero = new T.Group();
  scene.add(land, hero);
  const stone = new T.DodecahedronGeometry(),
    cube = new T.BoxGeometry(),
    cone = new T.ConeGeometry(1, 1, 6),
    gem = new T.OctahedronGeometry();
  function shape(
    parent: T.Object3D,
    g: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    a: number,
    b = a,
    d = a,
    lit = true,
  ) {
    const obj = new T.Mesh(
      g,
      lit
        ? new T.MeshStandardMaterial({ color: c, flatShading: true })
        : new T.MeshBasicMaterial({ color: c }),
    );
    obj.position.set(x, y, z);
    obj.scale.set(a, b, d);
    parent.add(obj);
    return obj;
  }
  function rock(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
  ) {
    const o = shape(land, stone, c, x, y, z, w, h, d);
    o.rotation.y = rand() * 6;
    return o;
  }
  function branch(
    x: number,
    y: number,
    z: number,
    X: number,
    Y: number,
    Z: number,
    r: number,
  ) {
    const dir = new T.Vector3(X - x, Y - y, Z - z);
    const o = shape(
      land,
      new T.CylinderGeometry(r * 0.6, r, dir.length(), 6),
      "#553451",
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      1,
    );
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  }
  for (let i = 0; i < 54; i++) {
    const x = rand() * 110 - 55,
      z = -18 - rand() * 37,
      y = -13 + rand() * 6;
    shape(
      land,
      cone,
      i % 2 ? "#746294" : "#52528a",
      x,
      y,
      z,
      4 + rand() * 8,
      10 + rand() * 17,
      8,
    ).rotation.y = rand();
  }
  for (let i = 0; i < 65; i++)
    rock(
      rand() * 90 - 45,
      rand() * 6 - 5,
      -16 - rand() * 31,
      4 + rand() * 5,
      0.5 + rand(),
      3,
      "#ffebdc",
    );
  for (const [x, y, z, s] of [
    [-10, 2, -14, 1.4],
    [11, 1, -11, 1.7],
    [6, 3, -21, 0.75],
    [-5, 4, -24, 0.65],
  ]) {
    shape(
      land,
      cone,
      "#564c79",
      x,
      y - s * 1.6,
      z,
      s * 1.6,
      s * 3,
      s * 1.6,
    ).rotation.z = pi;
    rock(x, y, z, 1.7 * s, 0.36 * s, 1.7 * s, "#67b89a");
    for (let j = -1; j <= 1; j++)
      shape(
        land,
        cone,
        "#287589",
        x + j * s * 0.65,
        y + s * 0.72,
        z,
        0.45 * s,
        (j ? 1.4 : 2.5) * s,
        0.45 * s,
      );
  }
  shape(land, new T.CylinderGeometry(8, 7, 1.6, 44), "#539f75", 0, -0.81, 0, 1);
  for (let i = 0; i < 64; i++) {
    const a = (i * pi) / 32,
      x = Math.cos(a) * 7.7,
      z = Math.sin(a) * 7.7;
    rock(x, -1.5, z, 1.6, 1.8, 1.4, "#51496c");
    rock(x, -0.23, z, 1.28, 0.4, 1.2, "#569978");
  }
  for (let i = 0; i < 27; i++) {
    let z = 6 - i * 0.34;
    rock(
      Math.sin(z) * 0.36 + rand() * 1.6 - 0.8,
      0.015,
      z,
      0.45 + rand() * 0.45,
      0.075,
      0.48,
      i % 3 ? "#b3af9e" : "#cebfab",
    );
  }
  const treeStart = land.children.length;
  for (const [x, z, s] of [
    [-5, -1, 1],
    [5.2, -2, 1.14],
    [-3.8, -5, 0.62],
    [6, 2, 0.7],
    [-6, 3, 0.85],
  ]) {
    branch(x, 0, z, x - 0.38 * s, 2.45 * s, z, 0.41 * s);
    for (let j = 0; j < 7; j++) {
      const X = x + Math.cos(j * 2) * 1.55 * s,
        Z = z + Math.sin(j * 2) * 1.25 * s,
        Y = (2.55 + rand() * 1.55) * s;
      branch(x - 0.24 * s, 1.45 * s, z, X, Y, Z, 0.19 * s);
      for (let k = 0; k < 5; k++)
        rock(
          X + (rand() - 0.5) * s,
          Y + 0.22 * k * s,
          Z + rand() * 0.66 * s,
          (1.35 - rand() * 0.45) * s,
          0.77 * s,
          1.15 * s,
          ["#bd457c", "#e45a88", "#ff7e9c", "#ff96ae", "#ffb3b1"][k],
        );
    }
  }
  const trees = land.children.slice(treeStart);
  for (let i = 0; i < 1450; i++) {
    const x = rand() * 15 - 7.5,
      z = rand() * 13 - 7;
    if (
      Math.hypot(x, z) > 7.8 ||
      Math.abs(x) < 1.32 ||
      Math.hypot(x, z + 3) < 2.3
    )
      continue;
    const h = rand() * 0.24 + 0.09;
    shape(
      land,
      cone,
      i % 2 ? "#87bf60" : "#398963",
      x,
      h / 2,
      z,
      0.06,
      h,
      0.05,
    ).rotation.z = rand() - 0.5;
    if (i % 5 === 0)
      rock(
        x,
        h,
        z,
        0.072,
        0.07,
        0.072,
        ["#fff2a3", "#fff5e4", "#fb90bd"][i % 3],
      );
    if (i % 23 === 0)
      rock(x, 0, z, 0.24 + rand() * 0.44, rand() * 0.57, 0.38, "#72778c");
  }
  for (const side of [-1, 1])
    for (const z of [-3, 1, 4]) {
      const x = side * (z === -3 ? 2.45 : 1.95);
      shape(land, cube, "#443758", x, 0.34, z, 0.32, 0.68, 0.32);
      shape(land, cube, "#ffe49c", x, 0.83, z, 0.34, 0.34, 0.34, false);
      shape(land, cone, "#483853", x, 1.11, z, 0.41, 0.26, 0.41).rotation.y =
        pi / 4;
    }
  for (let i = 0; i < 3; i++)
    shape(
      land,
      new T.CylinderGeometry(2.42 - i * 0.2, 2.53 - i * 0.2, 0.16, 32),
      "#797493",
      0,
      0.08 + 0.15 * i,
      -3,
      1,
    );
  const archStart = land.children.length;
  for (let i = 0; i < 24; i++) {
    const a = (i * pi) / 12;
    shape(
      land,
      cube,
      i % 3 ? "#464664" : "#696384",
      2.01 * Math.sin(a),
      2.31 + 2.01 * Math.cos(a),
      -3,
      0.507,
      i % 6 ? 0.46 : 0.75,
      0.57,
    ).rotation.z = -a;
    shape(
      land,
      gem,
      "#96fffc",
      2.01 * Math.sin(a),
      2.31 + 2.01 * Math.cos(a),
      -2.69,
      0.058,
      i % 6 ? 0.105 : 0.25,
      0.05,
      false,
    ).rotation.z = -a;
  }
  trees.push(...land.children.slice(archStart));
  const grove = new T.Group();
  scene.add(grove);
  for (const isTree of [true, false])
    for (const lit of [true, false]) {
      const parts: T.BufferGeometry[] = [];
      for (const obj of land.children.slice()) {
        const o = obj as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
        if (trees.includes(obj) !== isTree) continue;
        if (!!o.material.isMeshStandardMaterial !== lit) continue;
        o.updateMatrix();
        const g = o.geometry.index
          ? o.geometry.toNonIndexed()
          : o.geometry.clone();
        g.applyMatrix4(o.matrix);
        const colors = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < colors.length; i += 3)
          o.material.color.toArray(colors, i);
        g.setAttribute("color", new T.BufferAttribute(colors, 3));
        parts.push(g);
        land.remove(o);
      }
      if (!parts.length) continue;
      (isTree ? grove : land).add(
        new T.Mesh(
          mergeGeometries(parts),
          lit
            ? new T.MeshStandardMaterial({
                vertexColors: true,
                flatShading: true,
              })
            : new T.MeshBasicMaterial({ vertexColors: true }),
        ),
      );
    }
  const portal = new T.Mesh(
    new T.CircleGeometry(1.85, 80),
    new T.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader:
        "varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform float t;varying vec2 p;void main(){float r=length(p);
 float a=atan(p.y,p.x)+r*6.-t;
 float f=sin(5.*a+sin(3.*a+t)+r*12.)*.5+.5;
 vec3 c=mix(vec3(.18,.12,.54),vec3(.06,.97,.98),r*r+f*r*.29);
 c+=.38*pow(f,6.)*r+smoothstep(.91,.99,r)+vec3(.45,.14,.43)*exp(-5.*r);
 gl_FragColor=vec4(c,1.);}`,
    }),
  );
  portal.position.set(0, 2.31, -2.88);
  scene.add(portal);
  const light = new T.PointLight(0x38fffe, 17, 6);
  light.position.set(0, 2, -2);
  scene.add(light);
  const motes = Array.from({ length: 95 }, () =>
    shape(
      scene,
      gem,
      "#fff7b2",
      rand() * 18 - 9,
      rand() * 7,
      rand() * 12 - 7,
      0.018,
      0.035,
      0.018,
      false,
    ),
  );
  // Traveller faces down the path
  const body = (
    g: T.BufferGeometry,
    c: string,
    y: number,
    w: number,
    h: number,
    d: number,
    x = 0,
    z = 0,
  ) => shape(hero, g, c, x, y, z, w, h, d);
  const feet = [-0.14, 0.14].map((x) =>
    body(cube, "#29233f", 0.23, 0.19, 0.4, 0.24, x),
  );
  const coat = body(stone, "#233557", 0.66, 0.43, 0.51, 0.32);
  const hood = body(stone, "#344679", 1.28, 0.51, 0.53, 0.5);
  body(stone, "#151a31", 1.28, 0.45, 0.39, 0.33, 0, -0.21);
  for (const x of [-0.14, 0.14])
    body(gem, "#7fffff", 1.28, 0.04, 0.1, 0.04, x, -0.51);
  const collar = body(stone, "#fa4c32", 0.98, 0.51, 0.17, 0.45);
  body(cube, "#8a4629", 0.68, 0.49, 0.52, 0.25, 0, 0.29);
  body(cube, "#dc9351", 0.78, 0.52, 0.19, 0.27, 0, 0.31);
  body(cube, "#ffdc78", 0.72, 0.09, 0.13, 0.04, 0, 0.46);
  const scarf = body(cube, "#ed3229", 0.81, 0.2, 0.68, 0.08, -0.44, 0.27);
  scarf.rotation.z = -0.85;
  const hats = [new T.Group(), new T.Group(), new T.Group(), new T.Group()];
  hero.add(...hats);
  for (const side of [-1, 1]) {
    shape(
      hats[1],
      cone,
      "#ffbe82",
      0.3 * side,
      1.75,
      0,
      0.18,
      0.46,
      0.18,
    ).rotation.z = -side * 0.26;
    shape(
      hats[2],
      gem,
      "#75ffde",
      0.53 * side,
      1.35,
      0,
      0.12,
      0.43,
      0.12,
      false,
    ).rotation.z = -side * 0.6;
  }
  shape(
    hats[3],
    new T.CylinderGeometry(0.42, 0.38, 0.2, 10),
    "#ffad27",
    0,
    1.74,
    0,
    1,
  );
  for (let i = 0; i < 8; i++)
    shape(
      hats[3],
      cone,
      "#ffde63",
      Math.cos((i * pi) / 4) * 0.34,
      1.95,
      Math.sin((i * pi) / 4) * 0.34,
      0.105,
      0.32,
      0.105,
    );
  const fight = arena(hero, sound, end);
  const studio = new T.Scene(),
    portrait = hero.clone(),
    lens = new T.PerspectiveCamera(42, 1, 0.1, 20);
  studio.add(
    portrait,
    sun.clone(),
    new T.HemisphereLight(0xffffff, 0xd3b6ff, 1.9),
  );
  studio.background = new T.Color("#262b51");
  lens.position.set(0, 1.45, 3.6);
  lens.lookAt(0, 1, 0);

  function dress(color: string, trim: string, hat: number) {
    hood.material.color.set(color);
    coat.material.color.set(color).multiplyScalar(0.65);
    scarf.material.color.set(trim);
    collar.material.color.set(trim);
    hats.forEach((h, i) => {
      h.visible = i === hat;
      portrait.children[hero.children.indexOf(h)].visible = h.visible;
    });
    fight.setHat(hat);
  }
  const shadow = shape(
    scene,
    new T.CircleGeometry(0.46, 24),
    "#325765",
    0,
    0.1,
    0,
    1,
    1,
    1,
    false,
  );
  shadow.rotation.x = -pi / 2;
  const shards = Array.from({ length: 7 }, (_, i) =>
    shape(
      scene,
      gem,
      "#ffdb48",
      5 * Math.cos((i * 2 * pi) / 7),
      1,
      5 * Math.sin((i * 2 * pi) / 7),
      0.34,
      0.67,
      0.34,
      false,
    ),
  );
  for (const shard of shards) {
    const halo = new T.Mesh(
      new T.RingGeometry(0.47, 0.54, 32),
      new T.MeshBasicMaterial({ color: 0xffef8d, side: T.DoubleSide }),
    );
    halo.rotation.x = -pi / 2;
    halo.scale.set(3, 3, 3);
    shard.add(halo);
  }
  const keys = new Set<string>();
  let target: T.Vector3 | null = null,
    velocity = 0,
    night = false;
  function reset(n: boolean) {
    night = n;
    grove.visible = portal.visible = !n;
    sky.uniforms.night.value = +n;
    fog.color.set(n ? 0x59428a : 0xffc6ba);
    sun.color.set(n ? 0x525aff : 0xffdec2);
    sun.intensity = n ? 1.3 : 2;
    hero.position.set(0, 0, 2.8);
    hero.rotation.y = 0;
    target = null;
    shards.forEach((o) => (o.visible = n));
  }
  reset(false);
  function resize() {
    const aspect = innerWidth / innerHeight;
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 62 : 48;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1.65, devicePixelRatio));
    renderer.setSize(innerWidth, innerHeight, false);
  }
  resize();
  addEventListener("resize", resize);
  addEventListener("keydown", (e) => {
    if (fight.live || document.querySelector("dialog[open]")) return;
    keys.add(e.code);
    if (e.code === "Space") {
      e.preventDefault();
      if (!velocity) velocity = 6;
    }
    if (e.code === "KeyE" && !e.repeat) enter();
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  const ray = new T.Raycaster();
  renderer.domElement.onpointerdown = (e) => {
    if (fight.live) return;
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      camera,
    );
    if (!night && ray.intersectObject(portal).length) return enter();
    // Include the glow in the touch area, always targeting the shard centre.
    const picked = shards.find((o) => {
      if (!o.visible) return false;
      const point = o.position.clone().project(camera);
      return (
        Math.hypot(
          ((point.x + 1) * innerWidth) / 2 - e.clientX,
          ((1 - point.y) * innerHeight) / 2 - e.clientY,
        ) < 30
      );
    });
    target =
      picked?.position.clone() ??
      ray.ray.intersectPlane(
        new T.Plane(new T.Vector3(0, 1, 0), 0),
        new T.Vector3(),
      );
    if (target) {
      target.y = 0;
      target.clampLength(0, 7.4);
    }
  };
  let last = 0;
  renderer.setAnimationLoop((ms) => {
    const t = ms * 0.001,
      dt = Math.min(0.05, t - last);
    last = t;
    if (fight.live) {
      keys.clear();
      target = null;
      if (fight.frame(renderer, dt)) return;
    }
    const preview = document.querySelector<HTMLCanvasElement>(
      "dialog[open] #preview",
    );
    if (preview) {
      portrait.rotation.y = pi + Math.sin(t * 1.4) * 0.62;
      const size = Math.min(
        renderer.domElement.width,
        renderer.domElement.height,
        400,
      );
      renderer.setViewport(
        0,
        0,
        size / renderer.getPixelRatio(),
        size / renderer.getPixelRatio(),
      );
      renderer.render(studio, lens);
      preview
        .getContext("2d")!
        .drawImage(
          renderer.domElement,
          0,
          renderer.domElement.height - size,
          size,
          size,
          0,
          0,
          300,
          300,
        );
      renderer.setViewport(0, 0, innerWidth, innerHeight);
    }
    portal.material.uniforms.t.value = t;
    motes.forEach((o, i) => {
      o.position.y = (o.position.y + dt * 0.21) % 7;
      o.scale.setScalar(0.021 + 0.014 * Math.sin(i + t * 2));
    });
    const p = hero.position;
    const down = (a: string, b: string) => +(keys.has(a) || keys.has(b));
    const move = new T.Vector3(
      down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft"),
      0,
      down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp"),
    );
    if (document.querySelector("dialog[open]")) {
      keys.clear();
      target = null;
      move.setScalar(0);
    }
    if (move.length()) target = null;
    else if (target) {
      move.subVectors(target, p);
      move.y = 0;
      if (move.length() < 0.1) {
        target = null;
        move.setScalar(0);
      }
    }
    if (move.length()) {
      hero.rotation.y = Math.atan2(-move.x, -move.z);
      p.add(
        move
          .clampLength(0, 1)
          .normalize()
          .multiplyScalar(
            Math.min(dt * 4.6, target ? target.distanceTo(p) : 1),
          ),
      );
      const r = Math.hypot(p.x, p.z);
      if (r > 7.4) {
        p.x *= 7.4 / r;
        p.z *= 7.4 / r;
      }
    }
    const ground = Math.hypot(p.x, p.z + 3) < 2.25 ? 0.46 : 0;
    velocity -= dt * 15;
    p.y += velocity * dt;
    if (p.y <= ground) {
      p.y = ground;
      velocity = 0;
    }
    shadow.position.set(p.x, ground + 0.101, p.z);
    feet.forEach(
      (o, i) =>
        (o.rotation.x = move.length() ? Math.sin(14 * t + i * pi) * 0.75 : 0),
    );
    scarf.rotation.x = 0.25 * Math.sin(t * 4);
    shards.forEach((o, i) => {
      if (!o.visible) return;
      o.rotation.y = t * 2;
      o.rotation.x = 0.45;
      o.position.y = 1 + 0.18 * Math.sin(t * 3 + i);
      if (Math.hypot(o.position.x - p.x, o.position.z - p.z) < 0.87) {
        o.visible = false;
        collect();
      }
    });
    if (night) {
      const distance =
        8.2 / (Math.tan((camera.fov * pi) / 360) * Math.min(camera.aspect, 1));
      camera.position.set(0, distance * 0.92, distance * 0.41);
      camera.lookAt(0, 0, 0.7);
    } else {
      camera.position.set(p.x * 0.83, 4.05, Math.max(7.1, 8.2 + p.z));
      camera.lookAt(p.x * 0.83, 1.42, camera.position.z - 10);
    }
    renderer.render(scene, camera);
  });
  return { reset, dress, fight };
}
