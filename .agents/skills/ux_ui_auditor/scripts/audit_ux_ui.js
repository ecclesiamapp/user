const fs = require('fs');
const path = require('path');

const TARGET_DIRS = [
  'app',
  'components'
];

// Regras de substituição seguras
const REPLACEMENTS = [
  // 1. Substituir bg-white por bg-[var(--dash-surface)] quando for classe tailwind avulsa de contêiner
  {
    regex: /(?<![a-zA-Z0-9-])bg-white(?![a-zA-Z0-9-])/g,
    replace: 'bg-[var(--dash-surface)]',
    desc: "Substituindo bg-white por bg-[var(--dash-surface)]"
  },
  // 2. Substituir text-black por text-[var(--dash-text-primary)]
  {
    regex: /(?<![a-zA-Z0-9-])text-black(?![a-zA-Z0-9-])/g,
    replace: 'text-[var(--dash-text-primary)]',
    desc: "Substituindo text-black por text-[var(--dash-text-primary)]"
  },
  // 3. Substituir arredondamentos ríspidos por cantos modernos
  {
    regex: /(?<![a-zA-Z0-9-])rounded-\[(?:3[0-9]|4[0-9]|5[0-9])px\](?![a-zA-Z0-9-])/g,
    replace: 'rounded-2xl',
    desc: "Padronizando arredondamentos customizados extremos para rounded-2xl"
  }
];

const SHOW_AI_SLOP_DETAILS = process.argv.includes('--ai-slop');

// Rastreador Anti-AI-Slop (sinais de UI "vibe-coded")
const AI_SLOP_RULES = [
  { key: 'sub_12px', label: 'Textos < 12px (acessibilidade/idosos)', regex: /\btext-\[(?:[1-9]|10|11)px\]/g },
  { key: 'eyebrow_uppercase', label: 'Rótulos eyebrow (uppercase tracking)', regex: /\buppercase\s+tracking-(?:wider|widest|\[)/g },
  { key: 'backdrop_blur', label: 'Glassmorphism (backdrop-blur)', regex: /\bbackdrop-blur(?:-[a-z0-9\[\]]+)?/g },
  { key: 'sparkles_icon', label: 'Ícone <Sparkles> (verificar contexto IA)', regex: /<Sparkles\b/g },
  { key: 'decorative_pulse', label: 'Animação animate-pulse / animate-ping', regex: /\banimate-(?:pulse|ping)\b/g },
  { key: 'side_accent_border', label: 'Borda grossa lateral/superior (border-l/t-3/4)', regex: /\bborder-[lt]-(?:3|4|\[[34]px\])\b/g },
  { key: 'gradient_text', label: 'Texto com gradiente (bg-clip-text)', regex: /\bbg-clip-text\s+text-transparent\b/g },
];

// Procurar arquivos recursivamente
function walkDir(dir, callback) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walkDir(dirPath, callback);
    } else {
      if (dirPath.endsWith('.tsx') || dirPath.endsWith('.jsx')) {
        callback(dirPath);
      }
    }
  });
}

console.log("==========================================");
console.log("🛡️   INICIANDO AUDITORIA UX/UI (Ecclesiam App)");
console.log("==========================================\n");

let totalFilesChecked = 0;
let totalFixes = 0;
let warnings = [];
const aiSlopStats = Object.fromEntries(
  AI_SLOP_RULES.map((r) => [r.key, { label: r.label, count: 0, files: new Map() }])
);

TARGET_DIRS.forEach(targetDir => {
  const fullPath = path.join(process.cwd(), targetDir);
  walkDir(fullPath, (filePath) => {
    totalFilesChecked++;
    let content = fs.readFileSync(filePath, 'utf-8');
    let localFixes = 0;

    // Aplica substituições
    REPLACEMENTS.forEach(rule => {
      if (rule.regex.test(content)) {
        let matches = content.match(rule.regex).length;
        content = content.replace(rule.regex, rule.replace);
        localFixes += matches;
      }
    });

    // Emite Warnings para outras quebras de padrão
    if (/(?<![a-zA-Z0-9-])rounded-none(?![a-zA-Z0-9-])/.test(content)) {
      warnings.push(`[AVISO] 'rounded-none' detectado em: ${filePath} - Use rounded-2xl ou rounded-xl`);
    }
    if (/--dash-(?:bg|surface|text-primary|text-secondary),#[0-9a-fA-F]/.test(content)) {
      warnings.push(`[AVISO CONTRASTE] Fallback escuro hardcoded em variável --dash-* em: ${filePath} - Remova o hex de fallback para não quebrar o Modo Claro`);
    }

    // Coleta métricas Anti-AI-Slop
    AI_SLOP_RULES.forEach((rule) => {
      const matches = content.match(rule.regex);
      if (matches && matches.length > 0) {
        const entry = aiSlopStats[rule.key];
        entry.count += matches.length;
        entry.files.set(path.relative(process.cwd(), filePath), matches.length);
      }
    });

    if (localFixes > 0) {
      fs.writeFileSync(filePath, content, 'utf-8');
      totalFixes += localFixes;
      console.log(`✅ [CORRIGIDO] ${localFixes} infração(ões) em: ${filePath}`);
    }
  });
});

console.log("\n==========================================");
console.log(`Relatório de Auditoria:`);
console.log(`- Arquivos verificados: ${totalFilesChecked}`);
console.log(`- Correções automáticas aplicadas: ${totalFixes}`);
console.log(`- Avisos pendentes: ${warnings.length}`);
console.log("==========================================\n");

console.log("🎨 RADAR ANTI-AI-SLOP (Padrões Vibe-Coded):");
AI_SLOP_RULES.forEach((rule) => {
  const entry = aiSlopStats[rule.key];
  const badge = entry.count === 0 ? '✅' : '⚠️';
  console.log(`${badge} ${entry.label}: ${entry.count} ocorrência(s) em ${entry.files.size} arquivo(s)`);
  if (SHOW_AI_SLOP_DETAILS && entry.files.size > 0) {
    const topFiles = [...entry.files.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    topFiles.forEach(([f, c]) => console.log(`   - ${f} (${c})`));
  }
});
if (!SHOW_AI_SLOP_DETAILS) {
  console.log("   (Dica: rode com --ai-slop para listar os arquivos com mais ocorrências)");
}
console.log("");

if (warnings.length > 0) {
  console.log("🚨 AVISOS PARA CORREÇÃO MANUAL:");
  warnings.forEach(w => console.log(w));
}
