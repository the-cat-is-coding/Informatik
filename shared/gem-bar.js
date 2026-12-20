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

export function renderGemBar(container, currentModuleId, totalModules = 9) {
  const data = loadGems();
  container.innerHTML = "";
  const label = document.createElement("span");
  label.textContent = "Edelsteine:";
  label.style.fontWeight = "600";
  label.style.marginRight = "4px";
  container.appendChild(label);

  for (let i = 1; i <= totalModules; i++) {
    const id = `kap2-mod-${String(i).padStart(2, "0")}`;
    const slot = document.createElement("a");
    slot.href = `./modul-${String(i).padStart(2, "0")}.html`;
    slot.className = "gem-slot";
    if (id === currentModuleId) slot.classList.add("current");
    const entry = data[id];
    if (entry) {
      slot.classList.add("earned");
      slot.style.background = entry.colorHex || "#0f766e";
      slot.style.borderColor = entry.colorHex || "#0f766e";
      slot.title = `Modul ${i}: ${entry.name} (abgeschlossen)`;
      slot.textContent = "◆";
    } else {
      slot.title = `Modul ${i}: noch offen`;
      slot.textContent = String(i);
    }
    container.appendChild(slot);
  }
}
