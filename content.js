if (!window.__miniModalInjected) {
  window.__miniModalInjected = true;

  chrome.runtime.onMessage.addListener(async (message) => {
    if (message.action === "openModal") {
      await openModal(message.text);
    }
  });

  async function openModal(rawText) {
    // 🔹 import dinâmico
    const { fetchData } = await import(chrome.runtime.getURL("api.js"));
    const { xml2json } = await import(chrome.runtime.getURL("xml2json.js"));

    text = formatText(rawText);

    const res = await fetchData(text);

    if (!res || res.length === 0) {
      alert("Nenhum resultado encontrado na API.");
      return;
    }

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(res[0]["xml"], "text/xml");

    const json = xml2json(xmlDoc, "");
    const parsedJson = parseDictionaryResult(JSON.parse(json));

    if (document.getElementById("mini-modal-frame")) return;

    const iframe = document.createElement("iframe");
    iframe.id = "mini-modal-frame";
    iframe.src = chrome.runtime.getURL("modal/modal.html");
    iframe.style.cssText = `
      position: fixed;
      transform: translate(-50%, -50%);
      inset: 0px;
      width: 100%;
      height: 100%;
      background-color: rgba(10, 10, 10, 0);
      border: 1px solid #666;
      border-radius: 20px;
      top: 50%;
      left: 50%; 
      z-index: 999999;
    `;

    document.body.appendChild(iframe);

    iframe.onload = () => {
      iframe.contentWindow.postMessage(
        {
          type: "SET_DATA",
          word: parsedJson.word,
          senses: parsedJson.senses,
        },
        "*",
      );
    };
  }

  window.addEventListener("message", (e) => {
    if (e.data === "CLOSE_MODAL") {
      document.getElementById("mini-modal-frame")?.remove();
    }
  });
}

function normalizeArray(value) {
  return Array.isArray(value) ? value : [value];
}

function parseDictionaryResult(data) {
  if (!data?.entry) return null;

  const entry = data.entry;

  const word = entry.form?.orth ?? "";
  const pronunciation = entry.form?.pron?.["#text"] ?? "";

  const senses = normalizeArray(entry.sense).map((sense) => ({
    class: sense.gramGrp ?? "",
    definition: formatDefinition(sense.def),
  }));

  return {
    word,
    pronunciation,
    senses,
  };
}

function formatDefinition(def) {
  if (!def) return "";

  let text = def.trim();

  // 1️⃣ sanitiza primeiro
  text = escapeHtml(text);

  // 2️⃣ _itálico_ → <em>
  text = text.replace(/_([^_]+)_/g, "<em>$1</em>");

  // 3️⃣ quebra linhas (\n\n = parágrafo, \n = <br>)
  const paragraphs = text.split(/\n{2,}/).map((p) => p.replace(/\n/g, "<br>"));

  return paragraphs.map((p) => `<p>${p}</p>`).join("");
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatText(text) {
  let formatted = text.trim().toLowerCase();

  return formatted;
}

async function loadDict() {
  if (!dictCache) {
    dictCache = await fetch(chrome.runtime.getURL("data/dictionary.json")).then(
      (r) => r.json(),
    );
  }
  return dictCache;
}
