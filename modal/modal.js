const div = document.getElementById("text");
const title = document.getElementById("title");

const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
document.documentElement.dataset.theme = systemDark ? "dark" : "light";

window.addEventListener("message", (e) => {
  if (e.data?.type === "SET_DATA") {
    title.textContent = e.data.word;

    if (e.data.senses.length === 0) {
      div.innerHTML = "<i>Nenhum resultado encontrado.</i>";
      return;
    }

    const senses = e.data.senses;

    div.innerHTML = `
                        <div class="dictionary">
                        <div class="entry">

                            <div class="entry-header">
                  
                            </div>

                            <ul class="entry-definitions">
                            ${senses
                              .map(
                                (s) => `
                                <li><span class="entry-class">${s.class ? s.class.toUpperCase() : "N/A"}</span></li>
                                  <ul class="entry-definitions">
                                    <li>
                                      ${s.definition}
                                    </li>
                                  </ul>
                                `,
                              )
                              .join("")}
                            </ul>

                        </div>
                        </div>
                    `;
  }
});

document.getElementById("close").onclick = () => {
  window.parent.postMessage("CLOSE_MODAL", "*");
};
