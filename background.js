chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "openMiniModal",
      title: 'Ver Definição de "%s"',
      contexts: ["selection"],
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "openMiniModal" || !tab?.id) return;

  // 1️⃣ injeta o content.js SEMPRE
  chrome.scripting.executeScript(
    {
      target: { tabId: tab.id },
      files: ["content.js"],
    },
    () => {
      // 2️⃣ só depois envia a mensagem
      chrome.tabs.sendMessage(tab.id, {
        action: "openModal",
        text: info.selectionText,
      });
    },
  );
});
