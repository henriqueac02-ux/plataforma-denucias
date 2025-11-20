/*
 IA simples em português com regras básicas
*/
export function classificarTexto(texto) {
  if (!texto) return { categoria: 'Outros', urgencia: 'Baixa', justificativa: 'Sem conteúdo para análise.' };

  const t = texto.toLowerCase();

  if (t.includes('matar') || t.includes('vou te bater') || t.includes('ameaçar')) {
    return { categoria: 'Ameaça', urgencia: 'Alta', justificativa: 'Ameaça explícita encontrada.' };
  }

  if (t.includes('bullying') || t.includes('zoando') || t.includes('apelido')) {
    return { categoria: 'Bullying', urgencia: 'Média', justificativa: 'Indícios de bullying.' };
  }

  if (t.includes('racismo') || t.includes('preconceito') || t.includes('discriminação')) {
    return { categoria: 'Discriminação', urgencia: 'Média', justificativa: 'Conteúdo discriminatório.' };
  }

  return { categoria: 'Outros', urgencia: 'Baixa', justificativa: 'Nenhum risco evidente.' };
}
