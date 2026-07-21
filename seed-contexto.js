'use strict';

const fs = require('fs');
const path = require('path');
const { migrar, fatos, closeDb } = require('./src/index');

const CONTEXTO_PATH = path.join(__dirname, 'contexto-enzo.md');

function parseMarkdownSections(content) {
  const sections = {};
  let currentSection = null;

  const lines = content.split('\n');
  for (const line of lines) {
    const sectionMatch = line.match(/^## (.+)$/);
    if (sectionMatch) {
      currentSection = sectionMatch[1].trim().toLowerCase()
        .replace(/ç/g, 'c').replace(/õ/g, 'o').replace(/á|â/g, 'a')
        .replace(/é|ê/g, 'e').replace(/í/g, 'i').replace(/ó/g, 'o').replace(/ú/g, 'u')
        .replace(/\s+/g, '_');
      sections[currentSection] = [];
    } else if (line.startsWith('- ') && currentSection) {
      sections[currentSection].push(line.slice(2).trim());
    }
  }

  return sections;
}

function seed() {
  console.log('=== Seed Contexto Enzo ===\n');

  if (!fs.existsSync(CONTEXTO_PATH)) {
    console.error(`Erro: Arquivo não encontrado: ${CONTEXTO_PATH}`);
    process.exit(1);
  }

  const content = fs.readFileSync(CONTEXTO_PATH, 'utf-8');
  const sections = parseMarkdownSections(content);

  const fatosParaInserir = [
    { categoria: 'nicho', conteudo: sections.nicho?.join(', ') },
    { categoria: 'projetos_atuais', conteudo: sections.projetos_atuais?.join('; ') },
    { categoria: 'tom_de_voz', conteudo: sections.tom_de_voz?.join('; ') },
    { categoria: 'preferencias', conteudo: sections.preferencias?.join('; ') }
  ].filter(f => f.conteudo);

  migrar();
  console.log('[ok] Migrations aplicadas\n');

  let inseridos = 0;
  for (const fato of fatosParaInserir) {
    const existentes = fatos.listarFatosPorCategoria(fato.categoria);
    const jaExiste = existentes.some(f => f.conteudo === fato.conteudo);

    if (jaExiste) {
      console.log(`[skip] Fato '${fato.categoria}' já existe`);
    } else {
      fatos.inserirFato(fato);
      console.log(`[ok] Fato '${fato.categoria}' inserido`);
      inseridos++;
    }
  }

  console.log(`\n${inseridos} fatos inseridos com sucesso!`);
}

try {
  seed();
} catch (err) {
  console.error('ERRO:', err.message);
  process.exit(1);
} finally {
  closeDb();
}