const STORAGE_KEY = "krypto_gems_v1";

export function loadGems() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch { return {}; }
}

export function awardGem(moduleId, gemMeta) {
  const data = loadGems();
  data[moduleId] = { ...gemMeta, completedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

export function renderGemBox(container, modulesMeta) {
  const earned = loadGems();
  container.innerHTML = "";

  const label = document.createElement("div");
  label.className = "gem-box-label";
  label.textContent = "Edelsteine";
  container.appendChild(label);

  const rowsWrap = document.createElement("div");
  rowsWrap.className = "gem-rows";

  const row1 = document.createElement("div");
  row1.className = "gem-row";

  const row2 = document.createElement("div");
  row2.className = "gem-row";

  modulesMeta.forEach((mod, idx) => {
    const num = String(mod.order).padStart(2, "0");
    const entry = earned[mod.moduleId];
    const isEarned = Boolean(entry);
    const gemName = (entry && entry.name) || (mod.gem && mod.gem.name) || `Modul ${mod.order}`;
    const colorHex = (entry && entry.colorHex) || (mod.gem && mod.gem.colorHex) || "#0f766e";

    const item = document.createElement("a");
    item.href = `./modul-${num}.html`;
    item.className = "gem-item" + (isEarned ? " earned" : "");
    item.title = `Modul ${mod.order}: ${gemName}${isEarned ? " (abgeschlossen)" : " (noch offen)"}`;

    const slot = document.createElement("div");
    slot.className = "gem-slot" + (isEarned ? " earned" : "");
    if (isEarned) {
      slot.style.background = colorHex;
      slot.style.borderColor = colorHex;
      slot.textContent = "◆";
    } else {
      slot.textContent = String(mod.order);
    }

    const caption = document.createElement("span");
    caption.className = "gem-caption";
    caption.textContent = gemName;

    item.appendChild(slot);
    item.appendChild(caption);

    if (idx < 5) row1.appendChild(item);
    else row2.appendChild(item);
  });

  rowsWrap.appendChild(row1);
  rowsWrap.appendChild(row2);
  container.appendChild(rowsWrap);
}

export function renderGemBar(container, modulesMeta) {
  return renderGemBox(container, modulesMeta);
}
