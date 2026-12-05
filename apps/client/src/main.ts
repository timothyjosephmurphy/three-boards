import "./style.css";
import {
  PIECES,
  PIECE_KINDS,
  SHORT_SKIRMISH_TICKS,
  SKIRMISH_TICKS,
  type MapId,
  type PieceKind,
} from "@three-boards/content";
import type { PlayerView } from "@three-boards/sim";
import { CREDIT_PARAGRAPHS } from "./credits.js";
import { startSkirmish, type HudState, type Skirmish } from "./session.js";

const found = document.querySelector("#app");
if (!(found instanceof HTMLElement)) throw new Error("Missing #app");
const root: HTMLElement = found;

let skirmish: Skirmish | null = null;

function showGate(): void {
  skirmish?.destroy();
  skirmish = null;
  root.innerHTML = "";
  const gate = el("main", "gate");
  gate.append(
    el("p", "eyebrow", "One board"),
    el("h1", "", "Three Boards"),
    el("p", "lede", "A real-time strategy game inspired by The Player of Games by Iain M. Banks."),
    el(
      "p",
      "note",
      "You and a rival share a mosaic of territories. Works pay Matter. Standing decides the match. Unseen ground stays dark.",
    ),
  );

  const mapField = fieldset("Board");
  const mapFixed = radio("map", "ground", "Fixed ground", true);
  const mapSeeded = radio("map", "seeded", "Seeded land", false);
  mapField.append(mapFixed.label, mapSeeded.label);

  const lengthField = fieldset("Length");
  const full = radio("length", String(SKIRMISH_TICKS), "Three minutes", true);
  const short = radio("length", String(SHORT_SKIRMISH_TICKS), "Forty-five seconds", false);
  lengthField.append(full.label, short.label);

  const seedWrap = el("div", "seed-row");
  const seedLabel = el("label", "", "Seed");
  const seedInput = document.createElement("input");
  seedInput.type = "number";
  seedInput.value = "1";
  seedInput.min = "1";
  seedInput.id = "seed";
  seedLabel.setAttribute("for", "seed");
  seedWrap.append(seedLabel, seedInput);

  const choices = el("div", "choices");
  choices.append(mapField, lengthField, seedWrap);

  const actions = el("div", "gate-actions");
  const begin = button("Begin skirmish", "primary");
  const about = button("About");
  actions.append(begin, about);

  gate.append(
    choices,
    actions,
    el(
      "p",
      "hint",
      "Left-click selects your pieces in a territory. Right-click marches them. Drag to pan, wheel to zoom. Space pauses.",
    ),
    el(
      "p",
      "legal-short",
      "An unofficial fan work. Not affiliated with or endorsed by the Estate of Iain Banks or his publishers.",
    ),
  );
  root.append(gate);

  about.addEventListener("click", openAbout);
  begin.addEventListener("click", () => {
    const mapId: MapId = mapSeeded.input.checked ? "seeded" : "ground";
    const durationTicks = short.input.checked ? SHORT_SKIRMISH_TICKS : SKIRMISH_TICKS;
    const seed = Math.max(1, Math.floor(Number(seedInput.value) || 1));
    void showTable(mapId, seed, durationTicks);
  });
}

async function showTable(mapId: MapId, seed: number, durationTicks: number): Promise<void> {
  root.innerHTML = "";
  const table = el("section", "table");
  const bar = el("header", "bar");
  const brand = el("div", "brand");
  brand.append(
    el("strong", "", "Three Boards"),
    el("span", "", mapId === "ground" ? "Fixed ground" : `Seeded land ${seed}`),
  );
  const stats = el("div", "stats");
  const matter = stat("You · matter", "you");
  const standing = stat("You · standing", "you");
  const rival = stat("Rival · standing", "rival");
  stats.append(matter.wrap, standing.wrap, rival.wrap);
  const clock = el("div", "clock");
  const time = el("strong", "", "0:00");
  const phase = el("span", "", "Running");
  clock.append(time, phase);
  const controls = el("div", "controls");
  const pause = button("Pause");
  const speed1 = button("1×");
  const speed2 = button("2×");
  const speed4 = button("4×");
  const about = button("About");
  controls.append(pause, speed1, speed2, speed4, about);
  bar.append(brand, stats, clock, controls);

  const stage = el("div", "stage");
  const boardHost = el("div", "");
  boardHost.id = "board";

  const foot = el("footer", "bar foot");
  const selection = el("div", "selection");
  const selectionTitle = el("p", "", "Nothing selected");
  const selectionHint = el("p", "hint", "Left-click your pieces, then right-click a territory.");
  selection.append(selectionTitle, selectionHint);
  const builds = el("div", "builds");
  const buildButtons = new Map<PieceKind, HTMLButtonElement>();
  for (const kind of PIECE_KINDS) {
    const control = document.createElement("button");
    control.type = "button";
    const name = kind[0]!.toUpperCase() + kind.slice(1);
    control.append(
      document.createTextNode(name),
      document.createElement("br"),
      small(String(PIECES[kind].cost)),
    );
    builds.append(control);
    buildButtons.set(kind, control);
  }
  const hold = button("Hold");
  const home = button("Send home");
  builds.append(hold, home);
  foot.append(selection, builds);

  const result = el("div", "result hidden");
  const card = document.createElement("article");
  const resultTitle = el("h2", "", "");
  const resultBody = el("p", "", "");
  const scores = el("p", "", "");
  const again = button("New skirmish", "primary");
  card.append(resultTitle, resultBody, scores, again);
  result.append(card);
  stage.append(boardHost, result);

  table.append(bar, stage, foot);
  root.append(table);
  about.addEventListener("click", openAbout);

  skirmish = await startSkirmish({
    mapId,
    seed,
    durationTicks,
    host: boardHost,
    onFrame: (state) => paintHud(state),
  });

  pause.addEventListener("click", () => skirmish?.togglePause());
  speed1.addEventListener("click", () => skirmish?.setSpeed(1));
  speed2.addEventListener("click", () => skirmish?.setSpeed(2));
  speed4.addEventListener("click", () => skirmish?.setSpeed(4));
  hold.addEventListener("click", () => skirmish?.hold());
  home.addEventListener("click", () => skirmish?.sendHome());
  again.addEventListener("click", showGate);
  for (const [kind, control] of buildButtons) {
    control.addEventListener("click", () => skirmish?.build(kind));
  }

  function paintHud(state: HudState): void {
    const view = state.view;
    matter.value.textContent = String(view.matter);
    standing.value.textContent = String(view.standing);
    const other = view.standings.find((entry) => entry.id !== view.you);
    rival.value.textContent = String(other?.standing ?? 0);
    time.textContent = formatRemaining(view.durationTicks - view.tick);
    phase.textContent = view.over ? "Closed" : state.paused ? "Paused" : "Running";
    pause.setAttribute("aria-pressed", state.paused ? "true" : "false");
    pause.textContent = state.paused ? "Resume" : "Pause";
    speed1.setAttribute("aria-pressed", state.speed === 1 ? "true" : "false");
    speed2.setAttribute("aria-pressed", state.speed === 2 ? "true" : "false");
    speed4.setAttribute("aria-pressed", state.speed === 4 ? "true" : "false");
    const units = view.yourUnits.filter((unit) => state.selected.includes(unit.id));
    if (units.length === 0) {
      selectionTitle.textContent = "Nothing selected";
    } else {
      const where = view.territories.find((territory) => territory.id === units[0]?.territory);
      selectionTitle.textContent = `${units.length} selected${where?.name ? ` at ${where.name}` : ""}`;
    }
    selectionHint.textContent = view.build
      ? `Fielding ${view.build.piece} · ${Math.ceil(view.build.remaining / 10)}s`
      : state.note || "Left-click selects. Right-click marches. Keys 1–4 field pieces.";
    const locked = view.over || view.eliminated;
    for (const [kind, control] of buildButtons) {
      control.disabled = locked || view.build !== null || view.matter < PIECES[kind].cost;
    }
    hold.disabled = locked || units.length === 0;
    home.disabled = locked || units.length === 0;
    if (view.over) {
      const copy = describeEnd(view);
      resultTitle.textContent = copy.title;
      resultBody.textContent = copy.detail;
      scores.textContent = `You ${view.standing} · Rival ${other?.standing ?? 0}`;
      result.classList.remove("hidden");
    }
  }
}

function describeEnd(view: PlayerView): { title: string; detail: string } {
  if (view.endReason === "seat") {
    if (view.winner === view.you) {
      return {
        title: "Seat taken",
        detail: "The rival's seat is yours. Their standing stays where it was.",
      };
    }
    return {
      title: "Seat lost",
      detail: "The rival reached your seat. Your standing stays where it was.",
    };
  }
  if (view.winner === view.you) {
    return { title: "Higher standing", detail: "When the clock closed, your standing was ahead." };
  }
  if (view.winner === null) {
    return { title: "Level standing", detail: "When the clock closed, the standing was even." };
  }
  return {
    title: "Higher standing",
    detail: "When the clock closed, the rival's standing was ahead.",
  };
}

function openAbout(): void {
  const existing = document.querySelector("dialog");
  existing?.remove();
  const dialog = document.createElement("dialog");
  const title = el("h2", "", "About");
  dialog.append(title);
  for (const paragraph of CREDIT_PARAGRAPHS) dialog.append(el("p", "", paragraph));
  const close = button("Close", "primary");
  close.addEventListener("click", () => dialog.close());
  dialog.append(close);
  document.body.append(dialog);
  dialog.showModal();
  dialog.addEventListener("close", () => dialog.remove());
}

function formatRemaining(ticks: number): string {
  const seconds = Math.max(0, Math.ceil(ticks / 10));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

function el(tag: string, className: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label: string, kind = ""): HTMLButtonElement {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = label;
  if (kind) node.className = kind;
  return node;
}

function small(text: string): HTMLElement {
  return el("small", "", text);
}

function stat(label: string, className: string): { wrap: HTMLElement; value: HTMLElement } {
  const wrap = el("div", `stat ${className}`);
  const value = el("b", "", "0");
  wrap.append(el("span", "", label), value);
  return { wrap, value };
}

function fieldset(legend: string): HTMLFieldSetElement {
  const node = document.createElement("fieldset");
  const label = document.createElement("legend");
  label.textContent = legend;
  node.append(label);
  return node;
}

function radio(
  name: string,
  value: string,
  text: string,
  checked: boolean,
): { label: HTMLLabelElement; input: HTMLInputElement } {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "radio";
  input.name = name;
  input.value = value;
  input.checked = checked;
  label.append(input, document.createTextNode(text));
  return { label, input };
}

showGate();
