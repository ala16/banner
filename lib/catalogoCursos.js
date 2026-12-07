// Acerta a grafia do nome do curso pelo catálogo do SENAR-SP:
//   "animais peconhentos" -> "Animais peçonhentos, espécies, prevenção de acidentes e primeiros socorros"
// Cada palavra digitada tem que aparecer no título (aceitando um ou dois erros de letra).
// Vale quando só um título tem todas, ou quando um só bate exatamente, sem palavras sobrando.
// Em qualquer outro caso ("jardineiro", "inseminação artificial") o nome fica como veio.

import { TITULOS } from "./titulosCatalogo.js";

const semAcento = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const PEQUENAS = new Set(["a", "o", "as", "os", "e", "de", "da", "do", "das", "dos", "em", "no", "na", "nos", "nas", "com", "para", "pra", "ao", "por", "curso", "mod", "i", "ii", "iii"]);

const palavras = (texto) =>
  semAcento(texto)
    .split(/[^a-z0-9]+/)
    .filter((p) => p && !PEQUENAS.has(p));

// Códigos internos do catálogo que não vão para o banner.
const SEM_PREFIXO = /^(?:PPSC|JEA)\s+[-–]\s+/;

function distancia(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let anterior = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const atual = [i];
    for (let j = 1; j <= b.length; j++) {
      atual[j] = Math.min(anterior[j] + 1, atual[j - 1] + 1, anterior[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    anterior = atual;
  }
  return anterior[b.length];
}

// "peconhentos" ~ "peconhentos"; "inseminacao" ~ "inceminacao"; "carne" ~ "carnes".
function parecida(digitada, oficial) {
  if (digitada === oficial) return true;
  if (digitada.length < 4) return false;
  return distancia(digitada, oficial) <= (digitada.length >= 7 ? 2 : 1);
}

const CATALOGO = TITULOS.map(([titulo, horas]) => {
  const limpo = titulo.replace(SEM_PREFIXO, "");
  return { titulo: limpo, horas, palavras: palavras(limpo) };
});

// Devolve { titulo, horas } do catálogo, ou null se não achar um único título.
export function acharNoCatalogo(nome) {
  const digitadas = palavras(nome || "");
  if (!digitadas.length || !digitadas.some((p) => p.length >= 4)) return null;
  const candidatos = [];
  for (const item of CATALOGO) {
    const usadas = new Set();
    const todas = digitadas.every((p) => {
      const i = item.palavras.findIndex((o, k) => !usadas.has(k) && parecida(p, o));
      if (i < 0) return false;
      usadas.add(i);
      return true;
    });
    if (!todas) continue;
    candidatos.push({ ...item, sobrando: item.palavras.length - usadas.size });
  }
  const exatos = candidatos.filter((c) => c.sobrando === 0);
  const achado = candidatos.length === 1 ? candidatos[0] : exatos.length === 1 ? exatos[0] : null;
  return achado && { titulo: achado.titulo, horas: achado.horas };
}

// Corrige curso (e descrição, quando o modelo tem) pelo título oficial.
// Com descrição, "Artesanato em argila - Utilitários e decorativos" vira curso + descrição.
export function corrigirCurso({ curso, descricao }, { comDescricao = false } = {}) {
  if (!curso) return null;
  const juntos = descricao && acharNoCatalogo(`${curso} ${descricao}`);
  const achado = juntos || acharNoCatalogo(curso);
  if (!achado) return null;
  if (!comDescricao) return { curso: achado.titulo, horas: achado.horas };
  const [nome, ...resto] = achado.titulo.split(/\s+[-–]\s+/);
  const r = { curso: nome, horas: achado.horas };
  // A descrição digitada só é trocada quando ela também bateu com o catálogo.
  if (resto.length && (juntos || !descricao)) r.descricao = resto.join(" - ");
  return r;
}
