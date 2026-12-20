const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const POLY_GRID = [
  ["A","B","C","D","E"],
  ["F","G","H","I/J","K"],
  ["L","M","N","O","P"],
  ["Q","R","S","T","U/V"],
  ["W","X","Y","Z",""]
];

const METHOD_META = {
  concept: {
    label: "Schnupper-Vorschau (CAESAR)",
    description: "Zeigt beispielhaft, wie sich ein Klartext bei einer Verschiebung verändert."
  },
  polybius: {
    label: "Polybius-Quadrat (5×5)",
    description: "Kodiert Buchstaben als zweistellige Zeilen-/Spalten-Ziffern (I/J und U/V zusammengefasst)."
  },
  masonic: {
    label: "Freimaurer / Gitter-Demo (CAESAR-Vorschau)",
    description: "Für eigene Gitter-Symbole zeichnest du auf Papier; hier siehst du eine Buchstaben-Vorschau."
  },
  caesar: {
    label: "CAESAR-Verschiebung",
    description: "Verschiebt jeden Buchstaben um i Positionen im Alphabet (1–25)."
  },
  skytale: {
    label: "SKYTALE (Transposition)",
    description: "Ordnet Buchstaben zeilenweise nach Spaltenbreite an und liest spaltenweise aus."
  },
  permutation: {
    label: "PERMUTATION (Substitutionstabelle)",
    description: "Ersetzt jeden Buchstaben eindeutig anhand eines 26-Zeichen-Schlüsselalphabets."
  },
  "mask-xor": {
    label: "Binäre Maskierung (Kopieren / Negieren)",
    description: "Wendet einen Bit-Schlüssel wiederholt an: 0 kopiert, 1 negiert (0↔1)."
  },
  vigenere: {
    label: "VIGENÈRE (Schlüsselwort)",
    description: "Verschiebt buchstabenweise mit einem wiederholten Schlüsselwort (A=0, B=1, …)."
  }
};

function caesarShift(text, shift) {
  return [...text.toUpperCase()].map(ch => {
    const idx = A.indexOf(ch);
    if (idx === -1) return ch;
    return A[(idx + shift + 2600) % 26];
  }).join("");
}

function polyEncode(text) {
  const map = {};
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      for (const ch of POLY_GRID[r][c].split("/")) {
        if (ch) map[ch] = `${r+1}${c+1}`;
      }
    }
  }
  return [...text.toUpperCase()].map(ch => map[ch] || "").filter(Boolean).join(" ");
}

function skytaleEncode(text, cols) {
  const clean = text.toUpperCase().replace(/[^A-Z]/g, "");
  const k = Math.max(2, Number(cols) || 3);
  const rows = Math.ceil(clean.length / k);
  let out = "";
  for (let c = 0; c < k; c++) {
    for (let r = 0; r < rows; r++) {
      const idx = r * k + c;
      if (idx < clean.length) out += clean[idx];
    }
  }
  return out;
}

function permutationEncode(text, keyAlphabet) {
  const cleanKey = String(keyAlphabet || "").toUpperCase().replace(/[^A-Z]/g, "");
  if (cleanKey.length !== 26) {
    return "Bitte ein 26-Zeichen-Schlüsselalphabet angeben (z. B. ZEABCDYXWHIVUTGFJKRQLMSNPO).";
  }
  return [...text.toUpperCase()].map(ch => {
    const idx = A.indexOf(ch);
    return idx === -1 ? ch : cleanKey[idx];
  }).join("");
}

function maskXor(bits, key) {
  const b = bits.replace(/[^01]/g, "");
  const k = String(key || "0").replace(/[^01]/g, "") || "0";
  return [...b].map((ch, i) => (ch === k[i % k.length] ? "0" : "1")).join("");
}

function vigenereEncode(text, key) {
  const clean = text.toUpperCase().replace(/[^A-Z]/g, "");
  const k = String(key || "A").toUpperCase().replace(/[^A-Z]/g, "") || "A";
  return [...clean].map((ch, i) => {
    const shift = A.indexOf(k[i % k.length]);
    return A[(A.indexOf(ch) + shift) % 26];
  }).join("");
}

export function mountSandbox(container, sandboxCfg) {
  const type = sandboxCfg.cipherType || "concept";
  const meta = METHOD_META[type] || {
    label: `Verfahren: ${type}`,
    description: "Interaktive Vorschau für das aktuelle Modul."
  };
  const keyVal = typeof sandboxCfg.presetKey === "object"
    ? JSON.stringify(sandboxCfg.presetKey)
    : (sandboxCfg.presetKey ?? "");

  const showKeyField = type !== "polybius" && type !== "masonic";
  const keyLabel = type === "skytale"
    ? "Spaltenanzahl (Stabumfang):"
    : type === "permutation"
      ? "Schlüsselalphabet (26 Zeichen):"
      : type === "mask-xor"
        ? "Bit-Maske:"
        : type === "vigenere"
          ? "Schlüsselwort:"
          : "Verschiebung (i):";

  container.innerHTML = `
    <div class="sandbox-header">
      <span class="method-badge">Verfahren: ${meta.label}</span>
      <p class="sandbox-desc">${meta.description}</p>
    </div>
    <div class="sandbox-grid">
      <label>
        <strong>Eingabe</strong>
        <input type="text" id="sb-input" value="${sandboxCfg.presetText || ""}" ${sandboxCfg.allowCustomInput === false ? "disabled" : ""} />
      </label>
      ${showKeyField ? `
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <label style="display:flex; gap:6px; align-items:center; flex:1 1 240px;">
          <span style="white-space:nowrap;">${keyLabel}</span>
          <input type="text" id="sb-key" value="${keyVal}" />
        </label>
        <button type="button" id="sb-run">Aktualisieren</button>
      </div>` : `
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <button type="button" id="sb-run">Aktualisieren</button>
      </div>`}
      <div class="mono-out" id="sb-output"></div>
    </div>
  `;
  const inputEl = container.querySelector("#sb-input");
  const keyEl = container.querySelector("#sb-key");
  const outEl = container.querySelector("#sb-output");
  const btn = container.querySelector("#sb-run");

  const update = () => {
    const txt = inputEl.value;
    const key = keyEl ? keyEl.value : "";
    let res = "";
    if (type === "polybius") res = `Polybius: ${polyEncode(txt)}`;
    else if (type === "masonic") res = `Vorschau (CAESAR +3): ${caesarShift(txt, 3)}`;
    else if (type === "skytale") res = `SKYTALE (Spalten=${key}): ${skytaleEncode(txt, key)}`;
    else if (type === "permutation") res = `PERMUTATION: ${permutationEncode(txt, key)}`;
    else if (type === "mask-xor") res = `Maskiert: ${maskXor(txt, key)}`;
    else if (type === "vigenere") res = `VIGENÈRE (${key}): ${vigenereEncode(txt, key)}`;
    else res = `CAESAR (${key}): ${caesarShift(txt, Number(key) || 0)}`;
    outEl.textContent = res;
  };
  btn.addEventListener("click", update);
  inputEl.addEventListener("input", update);
  if (keyEl) keyEl.addEventListener("input", update);
  update();
}
