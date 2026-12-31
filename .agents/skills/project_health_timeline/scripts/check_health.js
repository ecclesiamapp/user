/**
 * Script de Avaliação Automatizada de Saúde do Prazo e Progresso Técnico
 * Ecclesiam App & Catedral de Colatina
 * Fonte da Verdade: [documentation]/planejamento/PLANO_DESENVOLVIMENTO_NATAL_2026.md
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const MILESTONES = [
  {
    id: 'fase_natal',
    name: 'Solenidade do Natal & Go-Live Pleno',
    liturgical_event: 'Natividade de Nosso Senhor Jesus Cristo',
    target_date: '2026-12-25',
    is_primary: false,
    deliverables: [
      'Grade especial da Novena de Natal, Missa da Vigília (Missa do Galo) e Ano Novo',
      'Cartas Pastorais de Natal do Pároco Pe. Irineu e do Bispo Dom Lauro em destaque',
      'Campanha de instalação do PWA com cartazes e displays nos bancos (/instalar/imprimir)',
      'Apontamento definitivo de DNS catedraldecolatina.org.br e Escudo Cloudflare',
      'Hardening de banco Supabase Pro e início do ciclo de mensalidade SaaS'
    ]
  },
  {
    id: 'homologacao_piloto_pe_irineu',
    name: 'Avaliação & Homologação do Site Piloto (Pe. Irineu)',
    liturgical_event: 'Homologação Pastoral com o Pároco da Catedral',
    target_date: null,
    started_at: '2026-12-30',
    is_primary: true,
    deliverables: [
      'Apresentação guiada do portal piloto da Catedral ao Pe. Irineu',
      'Coleta de feedbacks pastorais, litúrgicos e de conteúdo do Pároco',
      'Ajustes finos solicitados na homologação antes da liberação pública',
      'Aprovação final para Go-Live oficial e transição para a Fase 24 (Admin das Comunidades)'
    ]
  }
];

function getGitStatus() {
  try {
    const statusOut = execSync('git status --porcelain', { encoding: 'utf-8' }).trim();
    const branchOut = execSync('git branch --show-current', { encoding: 'utf-8' }).trim();
    const uncommittedLines = statusOut ? statusOut.split('\n').filter(Boolean) : [];
    
    return {
      branch: branchOut || 'main',
      isClean: uncommittedLines.length === 0,
      uncommittedCount: uncommittedLines.length,
      uncommittedFiles: uncommittedLines.map((l) => l.trim())
    };
  } catch (err) {
    return {
      branch: 'desconhecido',
      isClean: false,
      uncommittedCount: 0,
      uncommittedFiles: []
    };
  }
}

function calculateHealth() {
  const now = new Date();
  const git = getGitStatus();

  // Encontra o próximo marco ativo (prioriza marco futuro ou marco contínuo sem data fixa)
  let activeMilestone = MILESTONES.find(
    (m) => (m.target_date && new Date(m.target_date + 'T23:59:59') >= now) || m.target_date === null
  );
  if (!activeMilestone) {
    activeMilestone = MILESTONES[MILESTONES.length - 1];
  }

  let daysRemaining = null;
  let statusBadge = '🟢';
  let statusText = 'Em Avaliação & Homologação';
  let statusExplanation = `O site piloto está atualmente sob avaliação e homologação do Pároco Pe. Irineu (desde ${activeMilestone.started_at || '2026-12-30'}). Foco em demonstração, coleta de feedbacks e ajustes finais.`;

  if (activeMilestone.target_date) {
    const target = new Date(activeMilestone.target_date + 'T00:00:00');
    const diffTime = target.getTime() - now.getTime();
    daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    statusText = 'Excelente / No Prazo';
    statusExplanation = `Faltam ${daysRemaining} dias para o marco "${activeMilestone.name}" (${activeMilestone.liturgical_event}). Janela confortável para execução fora do expediente.`;

    if (daysRemaining <= 5) {
      statusBadge = '🔴';
      statusText = 'Crítico / Alerta de Prazo';
      statusExplanation = `Atenção máxima: restam apenas ${daysRemaining} dias até ${activeMilestone.target_date}. Foco estrito nas pendências bloqueantes.`;
    } else if (daysRemaining <= 12) {
      statusBadge = '🟡';
      statusText = 'Atenção / Ritmo Médio';
      statusExplanation = `Faltam ${daysRemaining} dias até ${activeMilestone.target_date}. Recomendado acelerar pendências imediatas.`;
    }
  }

  // Sugestões de trilhas por tempo disponível (Foco: Marco de Homologação — Pe. Irineu)
  const tracks = {
    min_30: {
      time: '30 minutos',
      title: 'Revisão de Homologação & Estabilidade do Piloto (Pe. Irineu)',
      tasks: [
        'Validar fluxos principais do portal piloto (Home, Horários, Comunidades, Secretaria) em mobile (375px) antes da sessão com o Pe. Irineu',
        'Garantir zero erros no console/build e sincronização do repositório'
      ]
    },
    min_60: {
      time: '1 hora',
      title: 'Roteiro Executivo & Ajustes Finos de Homologação',
      tasks: [
        'Preparar/revisar o plano de apresentação guiada ao Pe. Irineu (TASK-103) com pontos-chave pastorais e administrativos',
        'Aplicar eventuais ajustes rápidos solicitados durante a avaliação do pároco sem quebrar fluxos já aprovados'
      ]
    },
    min_120: {
      time: '2 horas',
      title: 'Sprint de Hardening & Feedbacks da Homologação',
      tasks: [
        'Consolidar feedbacks do Pe. Irineu e validar testes de backup/DSAR/segurança pré-aprovação final',
        'Preparar checklist de transição para o Go-Live definitivo e Fase 24 (Admin dos Mini-Sites das Comunidades)'
      ]
    },
    livre: {
      time: 'Livre / Maratona',
      title: 'Fechamento da Homologação & Preparação Pós-Aprovação',
      tasks: [
        'Concluir todos os itens da Fase 23, validar aprovação final com o Pe. Irineu e iniciar a Fase 24 com segurança'
      ]
    }
  };

  const output = {
    current_date: now.toISOString().split('T')[0],
    active_milestone: {
      id: activeMilestone.id,
      name: activeMilestone.name,
      event: activeMilestone.liturgical_event,
      target_date: activeMilestone.target_date,
      days_remaining: daysRemaining,
      health_badge: statusBadge,
      health_status: statusText,
      explanation: statusExplanation
    },
    milestones_overview: MILESTONES.map((m) => {
      const d = m.target_date
        ? Math.max(0, Math.ceil((new Date(m.target_date + 'T00:00:00').getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
        : null;
      return {
        id: m.id,
        name: m.name,
        target_date: m.target_date || 'Em andamento',
        days_remaining: d,
        is_active: m.id === activeMilestone.id
      };
    }),
    git_health: git,
    suggested_tracks: tracks
  };

  return output;
}

if (require.main === module) {
  const result = calculateHealth();
  console.log(JSON.stringify(result, null, 2));
}

module.exports = { calculateHealth, MILESTONES };
