export async function fetchData(text) {
  try {
    const response = await fetch(
      `https://api.dicionario-aberto.net/word/${text}`,
    );
    if (!response.ok) {
      throw new Error("Erro na rede ou servidor!");
    }
    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Ocorreu um erro:", error);
  }
}
