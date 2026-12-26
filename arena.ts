import * as T from "three";
export const foes = [
  { name: "Snooze imp", color: "#ac75ff", hp: 6, period: 2.35 },
  { name: "Scroll fiend", color: "#ff5672", hp: 9, period: 1.9 },
  { name: "Lord Later", color: "#387cc7", hp: 12, period: 1.65 },
];
export function arena(
  hero: T.Group,
  sound: (n: number) => void,
  end: (win: boolean, index: number) => void,
) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.1, 100);
  scene.background = new T.Color("#181434");
  scene.fog = new T.FogExp2("#291e54", 0.047);
  const key = new T.DirectionalLight(0xffe2d5, 2.4);
  key.position.set(4, 7, 5);
  const player = hero.clone(),
    boss = new T.Group();
  scene.add(key, new T.HemisphereLight(0xe9eeff, 0xb464f9, 2), player, boss);
  const crystal = new T.OctahedronGeometry(),
    rock = new T.DodecahedronGeometry(),
    spike = new T.ConeGeometry(1, 1, 7),
    box = new T.BoxGeometry();
  function mesh(
    parent: T.Object3D,
    g: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    glow = false,
  ) {
    const m = new T.Mesh(
      g,
      glow
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, flatShading: true }),
    );
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  }
  const lanes = [-1, 0, 1].map((i) => {
    mesh(scene, box, "#372f62", i * 2, -0.23, 0, 1.92, 0.4, 10);
    return mesh(scene, box, "#675c94", i * 2, 0, 0, 1.82, 0.07, 9.9, true);
  });
  for (let i = 0; i < 40; i++) {
    const h = 1 + 3 * Math.sin(i * 7) ** 2;
    mesh(
      scene,
      crystal,
      i % 3 ? "#542485" : "#ac6aff",
      (i % 2 ? 1 : -1) * (4 + (i % 5)),
      -0.5,
      6 - i * 0.6,
      0.65,
      h,
      0.8,
    ).rotation.z = Math.cos(i) * 0.32;
  }
  for (let i = 0; i < 100; i++)
    mesh(
      scene,
      crystal,
      "#ffeaff",
      Math.sin(i * 77) * 15,
      ((i * 17) % 23) * 0.52,
      -9 - (i % 5),
      0.035,
      0.055,
      0.035,
      true,
    );
  const ring = mesh(
    scene,
    new T.TorusGeometry(2, 0.04, 6, 64),
    "#efb4ff",
    0,
    2,
    -5,
    1,
    1,
    1,
    true,
  );
  const head = mesh(boss, rock, "#986add", 0, 0, 0, 1.35, 1.15, 1.13);
  mesh(boss, rock, "#211631", 0, -0.09, 0.57, 1.19, 0.81, 0.67);
  const fists: T.Mesh[] = [],
    horns: T.Mesh[] = [];
  for (const s of [-1, 1]) {
    horns.push(
      mesh(boss, spike, "#ffca67", s * 0.93, 0.93, 0, 0.34, 1.34, 0.36),
    );
    mesh(
      boss,
      crystal,
      "#ff6071",
      s * 0.47,
      0.05,
      1.21,
      0.38,
      0.16,
      0.13,
      true,
    ).rotation.z = s * 0.41;
    mesh(
      boss,
      spike,
      "#fff1db",
      s * 0.32,
      -0.48,
      1.1,
      0.115,
      0.37,
      0.15,
    ).rotation.z = Math.PI;
    fists.push(
      mesh(boss, rock, "#764dbc", s * 1.54, -0.35, 0.3, 0.53, 0.55, 0.55),
    );
  }
  const crown = mesh(
    boss,
    crystal,
    "#ffe172",
    0,
    1.3,
    0,
    0.27,
    0.57,
    0.27,
    true,
  );
  const bolt = mesh(scene, crystal, "#7ffff1", 0, 0, 0, 0.22, 0.22, 0.62, true);
  const blasts = lanes.map((_, i) =>
    mesh(scene, rock, "#ff4e66", (i - 1) * 2, 0.6, 0, 0.58, 0.58, 0.58, true),
  );
  const ui = document.querySelector<HTMLElement>("#fight")!;
  const el = (s: string) => ui.querySelector<HTMLElement>(s)!;
  let live = false,
    index = 0,
    lane = 1,
    life = 3,
    hp = 0,
    round = 0,
    timer = 0,
    shot = 0,
    flash = 0,
    elapsed = 0;
  let danger: number[] = [];
  let charged = false,
    damage = 1;
  function status() {
    el("#hearts").textContent = "♥".repeat(life);
    el("#enemy").textContent = foes[index].name + " · " + hp + " HP";
    el("progress").setAttribute("value", String(hp));
  }
  function finish(win: boolean) {
    live = false;
    ui.hidden = true;
    document.body.classList.remove("playing");
    end(win, index);
  }
  function attack() {
    if (!live) return;
    if (danger.includes(lane)) {
      const safe = [1, 0, 2].find((i) => !danger.includes(i))!;
      return dodge(safe - lane);
    }
    if (shot > 0) return;
    damage = charged ? 2 : 1;
    charged = false;
    bolt.material.color.set(damage === 2 ? "#ffdf57" : "#7ffff1");
    shot = 0.78;
    bolt.position.x = (lane - 1) * 2;
    sound(490);
  }
  function dodge(dir: number) {
    const threatened = danger.includes(lane);
    lane = Math.max(0, Math.min(2, lane + dir));
    if (threatened && !danger.includes(lane) && timer < 0.48) {
      charged = true;
      sound(990);
    } else sound(275);
  }
  el("#left").onclick = () => dodge(-1);
  el("#right").onclick = () => dodge(1);
  el("#fire").onclick = attack;
  el("#escape").onclick = () => finish(false);
  addEventListener("keydown", (e) => {
    if (!live || e.repeat) return;
    e.preventDefault();
    if (["ArrowLeft", "KeyA"].includes(e.code)) dodge(-1);
    if (["ArrowRight", "KeyD"].includes(e.code)) dodge(1);
    if (e.code === "Space") attack();
    if (e.code === "Escape") finish(false);
  });
  function aim() {
    danger = [lane];
    if (index === 2 || (index === 1 && round % 2 === 1))
      danger.push((lane + 1 + (round % 2)) % 3);
    timer = foes[index].period;
  }
  function start(i: number, bonus: number) {
    index = i;
    charged = false;
    life = 3 + bonus;
    hp = foes[i].hp;
    round = shot = flash = elapsed = 0;
    lane = 1;
    live = true;
    player.position.set(0, 0.06, 3);
    player.rotation.set(0, 0, 0);
    head.material.color.set(foes[i].color);
    ring.material.color.set(foes[i].color);
    horns.forEach((h, j) => {
      h.rotation.z = (j ? 1 : -1) * [-0.55, -1.3, 0.2][i];
      h.scale.y = 1.35 + i * 0.28;
    });
    crown.visible = i === 2;
    el("progress").setAttribute("max", String(hp));
    ui.hidden = false;
    document.body.classList.add("playing");
    status();
    aim();
  }
  function frame(renderer: T.WebGLRenderer, dt: number) {
    if (!live) return false;
    if (document.hidden) dt = 0;
    elapsed += dt;
    const aspect = innerWidth / innerHeight;
    camera.aspect = aspect;
    camera.position.set(0, 6, Math.max(11, 3 + 6.7 / aspect));
    camera.lookAt(0, 1.1, 0.35);
    camera.updateProjectionMatrix();
    timer -= dt;
    flash = Math.max(0, flash - dt);
    if (timer <= 0) {
      if (danger.includes(lane)) {
        life--;
        flash = 0.28;
        sound(90);
        status();
        if (!life) {
          finish(false);
          return false;
        }
      } else sound(810);
      round++;
      aim();
    }
    const ratio = timer / foes[index].period;
    lanes.forEach((m, i) => {
      const warn = danger.includes(i);
      m.material.color.set(
        warn
          ? ratio < 0.28
            ? "#ff425c"
            : "#a12f58"
          : i === lane
            ? "#20adab"
            : "#534e8a",
      );
      blasts[i].visible = warn;
      blasts[i].position.z = 3 - 6 * Math.min(1, ratio * 2.1);
      blasts[i].rotation.y = elapsed * 5;
    });
    el("#fire").textContent = danger.includes(lane) ? "Dodge!" : "Strike";
    el("#warning").textContent = flash
      ? "Hit!"
      : danger.includes(lane)
        ? "Dodge the red lane!"
        : charged
          ? "Perfect dodge • 2× strike!"
          : "Safe • Strike!";
    ui.classList.toggle("hurt", flash > 0);
    player.position.x = T.MathUtils.damp(
      player.position.x,
      (lane - 1) * 2,
      19,
      dt,
    );
    player.position.y = 0.08 + 0.09 * Math.abs(Math.sin(elapsed * 4));
    const before = shot;
    shot = Math.max(0, shot - dt);
    bolt.visible = shot > 0.45;
    bolt.position.x *= Math.exp(-dt * 7);
    bolt.position.z = 3 - (0.78 - shot) * 18;
    bolt.position.y = 1 + (0.78 - shot) * 2;
    if (before > 0.45 && shot <= 0.45) {
      hp = Math.max(0, hp - damage);
      status();
      sound(175);
      if (!hp) {
        finish(true);
        return false;
      }
    }
    el("#fire").style.setProperty("--ready", (1 - shot / 0.78) * 100 + "%");
    boss.position.set(
      0,
      1.72 + Math.sin(elapsed * 3) * 0.18,
      -3 - Math.max(0, shot <= 0.45 ? (shot - 0.24) * 2 : 0),
    );
    boss.rotation.z = 0.09 * Math.sin(elapsed * 2);
    fists.forEach(
      (f, i) => (f.position.y = -0.4 + 0.28 * Math.sin(elapsed * 4 + i * 3)),
    );
    renderer.render(scene, camera);
    return true;
  }
  function setHat(i: number) {
    player.children.slice(-4).forEach((o, j) => (o.visible = i === j));
  }
  return {
    start,
    frame,
    setHat,
    get live() {
      return live;
    },
  };
}
