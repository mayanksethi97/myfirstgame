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
  Shirt,
  Swords,
} from "lucide";
import { world } from "./world";
import { foes } from "./arena";
import { recordDay, current, dayNumber } from "./progress";
const day = () => dayNumber(new Date());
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
  lastDay: -1,
  streak: 0,
  best: 0,
  cleared: [] as number[],
  victories: [] as number[],
  outfit: [0, 0, 0],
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
if (state.done.length && state.lastDay === -1) {
  recordDay(state, dayNumber(new Date(state.day)));
  save();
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
  $("#streak").innerHTML = icon(Flame) + current(state, day()) + " day streak";
  $("#style").innerHTML = icon(Shirt) + "Outfit";
  $("#battle").innerHTML = icon(Swords) + "Battle";
  $("nav").hidden = night;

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
    recordDay(state, day());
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
          ? " • Portal open • " + state.streak + " day streak!"
          : " • Mission complete"),
    );
  };
}
function enter() {
  if (dialog.open || fight.live) return;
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
const { reset, dress, fight } = world(
  enter,
  () => {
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
  },
  sound,
  result,
);
$("#action").onclick = enter;
function tick() {
  if (state.day !== today()) {
    state.day = today();
    state.done = [];
    state.won = false;
    state.cleared = [];
    state.end = 0;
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
const palettes = [
  ["#344679", "#0ab99b", "#9d5be7", "#e15168", "#ffa62d", "#e7f5ff"],
  ["#ed3229", "#49ffd4", "#ffd451", "#ff87da", "#8658ff", "#f6ffff"],
];
const hats = ["None", "Fox", "Wings", "Crown"];
function equip([a, b, c]: number[]) {
  dress(palettes[0][a], palettes[1][b], c);
}
equip(state.outfit);
$("#style").onclick = () => {
  const draft = [...state.outfit];
  modal(
    '<h2>Outfit</h2><canvas width="300" height="300" id="preview"></canvas><div id="choices"></div><button class="primary">Save outfit</button>',
  );
  function refresh() {
    equip(draft);
    $("#choices").innerHTML =
      ["Hood", "Scarf", "Headwear"]
        .map(
          (name, k) =>
            name +
            '<div class="options">' +
            (palettes[k] || hats)
              .map((v, i) => {
                const locked =
                  k === 2 && i > 0 && !state.victories.includes(i - 1);
                const attr =
                  k < 2
                    ? 'class="swatch" style="background:' +
                      v +
                      '" aria-label="' +
                      name +
                      " " +
                      [
                        "Original",
                        "Mint",
                        k ? "Gold" : "Violet",
                        k ? "Pink" : "Rose",
                        k ? "Violet" : "Gold",
                        "White",
                      ][i] +
                      '"'
                    : "";
                return (
                  "<button " +
                  attr +
                  ' data-k="' +
                  k +
                  '" data-i="' +
                  i +
                  '" aria-pressed="' +
                  (draft[k] === i) +
                  '" ' +
                  (locked ? "disabled" : "") +
                  ">" +
                  (k < 2 ? "" : (locked ? icon(LockKeyhole, 12) : "") + v) +
                  "</button>"
                );
              })
              .join("") +
            "</div>",
        )
        .join("") + "<sub>Beat arena monsters to earn headwear.</sub>";
    document.querySelectorAll<HTMLButtonElement>("#choices button").forEach(
      (b) =>
        (b.onclick = () => {
          draft[Number(b.dataset.k)] = Number(b.dataset.i);
          sound();
          refresh();
        }),
    );
  }
  refresh();
  $(".primary").onclick = () => {
    state.outfit = draft;
    save();
    dialog.close();
    toast("Outfit saved");
  };
  dialog.addEventListener("close", () => equip(state.outfit), { once: true });
};
$("#streak").onclick = () => {
  const n = current(state, day()),
    done = state.lastDay === day();
  const start = n ? n - ((n - 1) % 7) : 1;
  modal(
    "<h2>" +
      n +
      " day streak</h2><em>Personal best · " +
      state.best +
      " days</em><p>" +
      (done
        ? "Today counts! Come back tomorrow to keep going."
        : "Finish any daily mission today to " +
          (n ? "continue" : "start") +
          " your streak.") +
      '</p><div class="days">' +
      Array.from(
        { length: 7 },
        (_, i) =>
          '<b class="' +
          (i + start <= n ? "lit" : "") +
          '">' +
          (i + start) +
          "</b>",
      ).join("") +
      "</div><p>One day per local calendar date. Missing a full day starts a new streak. You keep your XP and outfits.</p>",
  );
};
function choose() {
  modal(
    "<h2>Shadow arena</h2><em>" +
      (3 + state.done.length) +
      " hearts · +1 per daily mission</em><p>Use ← / → to move. Tap the center button or press Space to dodge or strike. Dodge just before impact for double damage.</p>" +
      foes
        .map(
          (f, i) =>
            '<button class="option"><span>' +
            f.name +
            "<sub>" +
            ["Easy", "Medium", "Hard"][i] +
            " · " +
            hats[i + 1] +
            "</sub></span><em>" +
            (state.cleared.includes(i)
              ? "Practice"
              : "+" + (i + 1) * 20 + " XP") +
            "</em></button>",
        )
        .join(""),
  );
  document.querySelectorAll<HTMLElement>(".option").forEach(
    (el, i) =>
      (el.onclick = () => {
        dialog.close();
        sound(210);
        fight.start(i, state.done.length);
      }),
  );
}
$("#battle").onclick = choose;
function result(win: boolean, i: number) {
  const reward = win && !state.cleared.includes(i) ? (i + 1) * 20 : 0;
  const unlock = win && !state.victories.includes(i);
  if (unlock) state.victories.push(i);
  if (reward) {
    state.cleared.push(i);
    state.xp += reward;
    save();
  }
  sound(win ? 870 : 120);
  draw();
  modal(
    "<h2>" +
      (win ? "Victory!" : "Regroup") +
      "</h2><p>" +
      (win
        ? foes[i].name +
          " defeated. " +
          (reward ? "+" + reward + " XP" : "Daily reward already collected.") +
          (unlock ? " " + hats[i + 1] + " unlocked!" : "")
        : "No progress lost. Dodge first, then strike. Finish daily missions for extra hearts.") +
      '</p><button class="primary">' +
      (unlock ? "Try on " + hats[i + 1] : win ? "Choose opponent" : "Retry") +
      '</button><button id="again">Arena menu</button>',
  );
  $(".primary").onclick = () => {
    if (unlock) {
      $("#style").click();
      $('[data-k="2"][data-i="' + (i + 1) + '"]').click();
    } else if (win) choose();
    else {
      dialog.close();
      fight.start(i, state.done.length);
    }
  };
  $("#again").onclick = choose;
}
tick();
draw();
setInterval(tick, 500);
