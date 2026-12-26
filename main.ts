import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-700.css";
import "@fontsource/outfit/latin-900.css";
import "./style.css";
import {
  createElement,
  Volume2,
  VolumeX,
  Settings,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Check,
  Flame,
  Timer,
  NotebookPen,
  MapPin,
  LockKeyhole,
  Orbit,
  X,
  ListChecks,
  Diamond,
} from "lucide";
import { world } from "./world";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const icon = (i: typeof X, size = 19) =>
  createElement(i, { width: size, height: size }).outerHTML;
const dialog = $("dialog") as HTMLDialogElement;
const today = () => new Date().toDateString();
const state = {
  day: today(),
  xp: 0,
  done: [] as number[],
  end: 0,
  muted: false,
  won: false,
};
let saving = true;
try {
  Object.assign(state, JSON.parse(localStorage.evolve || "{}"));
} catch {
  saving = false;
}
function save() {
  try {
    localStorage.evolve = JSON.stringify(state);
  } catch {
    saving = false;
    toast("Storage unavailable • session only");
  }
}
let open = innerWidth > 700 && innerHeight > 550,
  night = false,
  count = 0,
  active = -1;
let ctx: AudioContext | undefined;
function sound(freq = 600) {
  if (state.muted) return;
  ctx ??= new AudioContext();
  const osc = ctx.createOscillator(),
    vol = ctx.createGain();
  osc.frequency.value = freq;
  osc.frequency.exponentialRampToValueAtTime(
    freq * 1.5,
    ctx.currentTime + 0.16,
  );
  vol.gain.setValueAtTime(0.07, ctx.currentTime);
  vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);
  osc.connect(vol).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.4);
}
let timeout = 0;
function toast(msg: string) {
  $("#notice").textContent = msg;
  clearTimeout(timeout);
  timeout = window.setTimeout(() => ($("#notice").textContent = ""), 3400);
}
const missions = [
  {
    name: "Deep focus",
    desc: "5 minutes",
    xp: 50,
    color: "#78ebe6",
    icon: Timer,
    text: "Choose one task. Give it your full attention for five minutes. You can leave this tab while the timer runs.",
  },
  {
    name: "Get moving",
    desc: "10 stretches",
    xp: 30,
    color: "#ffac74",
    icon: Flame,
    text: "Take a movement break. Do ten gentle stretches at your own pace, seated or standing. Return here when you’re done.",
  },
  {
    name: "Daily reflection",
    desc: "Write one win",
    xp: 20,
    color: "#c7a0ff",
    icon: NotebookPen,
    text: "What’s one thing you’re proud of today? Your words are discarded when you finish. Only completion is saved.",
  },
];
function remaining() {
  const t = Math.max(0, Math.ceil((state.end - Date.now()) / 1000));
  return t
    ? Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0")
    : "Claim reward";
}
function draw() {
  $("#level").innerHTML =
    "LVL " +
    (1 + Math.floor(state.xp / 100)) +
    "<small>" +
    (state.xp % 100) +
    ' / 100 XP</small><progress max="100" value="' +
    (state.xp % 100) +
    '"></progress>';
  $("#audio").innerHTML = icon(state.muted ? VolumeX : Volume2);
  $("#settings").innerHTML = icon(Settings);
  $("#close").innerHTML = icon(X);
  $("#place").innerHTML =
    icon(MapPin, 16) + (night ? "Moonfall" : "Dawn Island");
  $("#toggle").innerHTML = night
    ? icon(Diamond) + "Sun shards <em>" + count + " / 7</em>"
    : icon(ListChecks) +
      "Daily missions <em>" +
      state.done.length +
      " / 3</em>" +
      icon(open ? ChevronUp : ChevronDown, 16);
  $("#quests").hidden = !open || night;
  $("#quests").innerHTML = missions
    .map((q, i) => {
      const done = state.done.includes(i);
      return (
        '<button><i style="--c:' +
        q.color +
        '">' +
        icon(q.icon) +
        "</i><span>" +
        q.name +
        "<sub>" +
        (done
          ? "Completed"
          : !i && state.end
            ? '<b class="clock">' + remaining() + "</b>"
            : q.desc) +
        "</sub></span><em>" +
        (done ? icon(Check) : "+" + q.xp + " XP") +
        "</em>" +
        icon(ChevronRight, 14) +
        "</button>"
      );
    })
    .join("");
  document
    .querySelectorAll("section button")
    .forEach((el, i) => ((el as HTMLElement).onclick = () => quest(i)));
  $("#action").className = state.done.length ? "" : "lock";
  $("#action").innerHTML = night
    ? icon(Orbit) + "Return home"
    : state.done.length
      ? icon(Orbit) + "Enter Moonfall"
      : icon(LockKeyhole, 16) + "Unlock portal";
}
function modal(html: string) {
  $("article").innerHTML = html;
  dialog.showModal();
}
$("#close").onclick = () => dialog.close();
dialog.onclose = () => {
  active = -1;
};
$("#toggle").onclick = () => {
  open = !open;
  draw();
};
$("#audio").onclick = () => {
  state.muted = !state.muted;
  save();
  sound();
  draw();
};
$("#settings").onclick = () =>
  modal(
    "<h2>Field guide</h2><p>Tap the ground to walk or use WASD or arrow keys. Space jumps. Tap the portal or press E to travel.</p><p>Complete any daily mission to open Moonfall. Collect seven shards for 50 XP once per day. Every 100 XP raises your level.</p><p>Missions refresh at local midnight. " +
      (saving
        ? "Progress stays in this browser. Clearing site data erases it."
        : "Saving unavailable.") +
      "</p>",
  );
function quest(i: number) {
  if (state.done.includes(i)) {
    toast("Completed today • New mission tomorrow");
    return;
  }
  active = i;
  const q = missions[i];
  modal(
    "<h2>" +
      q.name +
      "</h2><em>+" +
      q.xp +
      " XP</em><p>" +
      q.text +
      "</p>" +
      (i === 2
        ? '<textarea aria-label="Today’s win" placeholder="Today I…" maxlength="500"></textarea>'
        : "") +
      '<button class="primary">' +
      (i ? "Complete mission" : state.end ? remaining() : "Start 5 minutes") +
      "</button>",
  );
  $(".primary").onclick = () => {
    if (i === 2 && !($("textarea") as HTMLTextAreaElement).value.trim()) {
      $("textarea").focus();
      return;
    }
    if (!i && !state.end) {
      state.end = Date.now() + 300000;
      save();
      draw();
      dialog.close();
      toast("Focus started • Come back in 5 minutes");
      return;
    }
    if (!i && state.end > Date.now()) return;
    if (state.done.includes(i)) return;
    if (!i) state.end = 0;
    state.done.push(i);
    state.xp += q.xp;
    save();
    dialog.close();
    draw();
    sound(790);
    toast(
      "+" +
        q.xp +
        " XP" +
        (state.done.length === 1
          ? " • Portal unlocked!"
          : " • Mission complete"),
    );
  };
}
function enter() {
  if (dialog.open) return;
  if (!state.done.length) {
    open = true;
    draw();
    modal(
      '<h2>Open the portal</h2><p>Complete one daily mission to reach Moonfall. Find seven glowing sun shards there for a bonus 50 XP.</p><button class="primary">Choose a mission</button>',
    );
    $(".primary").onclick = () => dialog.close();
    return;
  }
  night = !night;
  count = 0;
  reset(night);
  sound(280);
  draw();
  if (night)
    toast(
      state.won
        ? "Practice run • Reward already claimed"
        : "Collect 7 sun shards for 50 XP",
    );
}
const reset = world(enter, () => {
  count++;
  sound(400 + count * 75);
  if (count === 7) {
    const bonus = state.won ? 0 : 50;
    state.won = true;
    state.xp += bonus;
    save();
    modal(
      "<h2>Moonfall restored</h2><p>All seven shards recovered. " +
        (bonus
          ? "You earned 50 XP!"
          : "Come back tomorrow for another reward.") +
        '</p><button class="primary">Return home</button>',
    );
    $(".primary").onclick = () => {
      dialog.close();
      enter();
    };
  }
  draw();
});
$("#action").onclick = enter;
function tick() {
  if (state.day !== today()) {
    state.day = today();
    state.done = [];
    state.won = false;
    night = false;
    reset(false);
    dialog.close();
    save();
    draw();
  }
  if (state.end) {
    const clock = document.querySelector(".clock");
    if (clock) clock.textContent = remaining();
    if (active === 0 && dialog.open && document.querySelector(".primary"))
      $(".primary").textContent = remaining();
  }
}
tick();
draw();
setInterval(tick, 500);
