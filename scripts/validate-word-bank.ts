import { categories, allWords } from "@/lib/word-bank";
import { hintIsValid } from "@/lib/words";

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");
const errors: string[] = [];
const ids = new Set<string>();
const words = new Set<string>();

for (const category of categories) {
  if (category.entries.length < 50) errors.push(`${category.id}: possui apenas ${category.entries.length} palavras`);
  for (const entry of category.entries) {
    if (ids.has(entry.id)) errors.push(`ID duplicado: ${entry.id}`);
    if (words.has(normalize(entry.word))) errors.push(`Palavra duplicada: ${entry.word}`);
    if (!hintIsValid(entry)) errors.push(`Dica inválida: ${entry.word} → ${entry.hint}`);
    if (!/^[a-z0-9-]+$/.test(entry.id)) errors.push(`ID inválido: ${entry.id}`);
    if (!category.id || entry.categoryId !== category.id) errors.push(`Categoria inválida em ${entry.word}`);
    ids.add(entry.id);
    words.add(normalize(entry.word));
  }
}

if (allWords.length < 250) errors.push(`Total insuficiente: ${allWords.length}`);
if (errors.length > 0) { console.error(errors.join("\n")); process.exit(1); }
console.log(`Banco válido: ${categories.length} categorias, ${allWords.length} palavras, ${ids.size} IDs únicos.`);
