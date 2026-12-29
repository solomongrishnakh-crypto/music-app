/* Zurück-Taste im Sternenhimmel: schließt nur die oberste offene Ansicht */
(() => {
  const $ = (id) => document.getElementById(id);
  const shown = (id) => { const e = $(id); return !!e && !e.hidden && e.style.display !== "none"; };
  const click = (sel) => { const e = document.querySelector(sel); if (e) e.click(); };
  const LAYERS = [
    ["voyLb", () => click("#voyLb")],
    ["prbLb", () => click("#prbLb")],
    ["galBig", () => click("#galBig")],
    ["moonMap", () => click("#moonMap .mx")],
    ["galOv", () => $("galOv").remove()],
    ["voyPanel", () => click("#voyPanel .vx")],
    ["prbPanel", () => click("#prbPanel .x")],
    ["info", () => click("#infoClose")],
  ];
  const count = () => LAYERS.filter(([id]) => shown(id)).length;
  let depth = (history.state && history.state.skyBack) || 0;
  let waiting = false;
  function sync() {
    if (waiting) return;
    const n = count();
    while (depth < n) history.pushState({ skyBack: ++depth }, "");
    if (depth > n) { const d = depth - n; depth = n; waiting = true; history.go(-d); }
  }
  addEventListener("popstate", (e) => {
    if (waiting) { waiting = false; sync(); return; }
    depth = (e.state && e.state.skyBack) || 0;
    const open = LAYERS.filter(([id]) => shown(id));
    open.slice(0, Math.max(0, open.length - depth)).forEach(([, close]) => close());
  });
  new MutationObserver(sync).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "style"] });
})();
