// JavaScript simples para consumir a API (backend)
const API_BASE = 'http://localhost:3000'; // ajuste se necessário

// ------------------- Função para enviar denúncia (texto)
async function enviarDenunciaTexto() {
  const texto = document.getElementById('texto').value.trim();
  const resultado = document.getElementById('resultado');

  if (!texto) {
    resultado.innerHTML = '<div style="color:#d97706">Por favor, escreva algo ou envie um áudio.</div>';
    return;
  }

  resultado.innerHTML = 'Enviando...';

  try {
    const res = await fetch(API_BASE + '/denuncia', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto })
    });

    const data = await res.json();
    if (res.ok) {
      resultado.innerHTML = '<div style="color:#16a34a">Denúncia enviada! Código: <strong>' + data.codigo + '</strong></div>';
    } else {
      resultado.innerHTML = '<div style="color:#dc2626">Erro: ' + (data.error || data.erro || JSON.stringify(data)) + '</div>';
    }
  } catch (e) {
    resultado.innerHTML = '<div style="color:#dc2626">Erro de rede: ' + e.message + '</div>';
  }
}

// ------------------- Função para enviar áudio (form-data)
async function enviarAudio(codigo) {
  const input = document.getElementById('arquivo');
  const resultado = document.getElementById('resultado');

  if (!input.files || input.files.length === 0) {
    resultado.innerHTML = '<div style="color:#d97706">Nenhum arquivo selecionado.</div>';
    return;
  }

  const arquivo = input.files[0];

  resultado.innerHTML = 'Enviando áudio...';

  const form = new FormData();
  form.append('audio', arquivo);

  try {
    const res = await fetch(API_BASE + '/denuncia/upload-audio/' + encodeURIComponent(codigo), {
      method: 'POST',
      body: form
    });
    const data = await res.json();
    if (res.ok) {
      resultado.innerHTML = '<div style="color:#16a34a">Áudio enviado e processado. Código: <strong>' + codigo + '</strong></div>';
    } else {
      resultado.innerHTML = '<div style="color:#dc2626">Erro: ' + (data.error || data.erro || JSON.stringify(data)) + '</div>';
    }
  } catch (e) {
    resultado.innerHTML = '<div style="color:#dc2626">Erro de rede: ' + e.message + '</div>';
  }
}

// ------------------- Função auxiliar: cria denúncia apenas para receber código (quando envio áudio depois)
async function criarDenunciaVazia() {
  const resultado = document.getElementById('resultado');
  resultado.innerHTML = 'Criando denúncia (aguardando áudio)...';
  try {
    const res = await fetch(API_BASE + '/denuncia', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto: '' })
    });
    const data = await res.json();
    if (res.ok) {
      resultado.innerHTML = 'Denúncia criada. Use o código <strong>' + data.codigo + '</strong> para enviar o áudio abaixo.';
      return data.codigo;
    } else {
      resultado.innerHTML = '<div style="color:#dc2626">Erro: ' + (data.error || data.erro || JSON.stringify(data)) + '</div>';
      return null;
    }
  } catch (e) {
    resultado.innerHTML = '<div style="color:#dc2626">Erro de rede: ' + e.message + '</div>';
    return null;
  }
}

// ------------------- Eventos na index.html
document.addEventListener('DOMContentLoaded', () => {
  const btnEnviar = document.getElementById('btn-enviar');
  const btnEnviarAudio = document.getElementById('btn-enviar-audio');

  if (btnEnviar) btnEnviar.addEventListener('click', enviarDenunciaTexto);

  if (btnEnviarAudio) btnEnviarAudio.addEventListener('click', async () => {
    // cria denúncia vazia e depois envia áudio com o código retornado
    const codigo = await criarDenunciaVazia();
    if (codigo) await enviarAudio(codigo);
  });

  // status.html
  const btnConsultar = document.getElementById('btn-consultar');
  if (btnConsultar) btnConsultar.addEventListener('click', async () => {
    const codigo = document.getElementById('codigo').value.trim();
    const resposta = document.getElementById('resposta');
    if (!codigo) { resposta.innerHTML = '<div style="color:#d97706">Digite o código.</div>'; return; }

    resposta.innerHTML = 'Buscando...';
    try {
      const res = await fetch(API_BASE + '/denuncia/status/' + encodeURIComponent(codigo));
      const data = await res.json();
      if (res.ok) {
        resposta.innerHTML = `
          <div class="denuncia-item"><strong>Status:</strong> ${data.status || '---'}</div>
          <div class="denuncia-item"><strong>Categoria:</strong> ${data.categoria || '---'}</div>
          <div class="denuncia-item"><strong>Urgência:</strong> ${data.urgencia || '---'}</div>
          <div class="denuncia-item"><strong>Texto:</strong> ${data.texto || '---'}</div>
          <div class="denuncia-item"><strong>Transcrição:</strong> ${data.transcricao || '---'}</div>
          <div class="denuncia-item"><strong>Caminho do áudio:</strong> ${data.audio_path || '---'}</div>
        `;
      } else {
        resposta.innerHTML = '<div style="color:#dc2626">Erro: ' + (data.error || data.erro || JSON.stringify(data)) + '</div>';
      }
    } catch (e) {
      resposta.innerHTML = '<div style="color:#dc2626">Erro de rede: ' + e.message + '</div>';
    }
  });

  // painel.html
  const btnCarregar = document.getElementById('btn-carregar');
  if (btnCarregar) btnCarregar.addEventListener('click', async () => {
    const lista = document.getElementById('lista');
    lista.innerHTML = 'Carregando...';
    try {
      // endpoint sugerido: GET /denuncia/listar - pode não existir no backend gerado. Ajuste se necessário.
      const res = await fetch(API_BASE + '/denuncia/listar');
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        if (data.length === 0) lista.innerHTML = 'Nenhuma denúncia encontrada.';
        else {
          lista.innerHTML = data.map(d => {
            const tag = d.urgencia === 'Alta' ? '<span class="tag urgente">URGENTE</span>' : (d.urgencia === 'Média' ? '<span class="tag media">Média</span>' : '<span class="tag baixa">Baixa</span>');
            return `<div class="denuncia-item">${tag} <strong>${d.codigo}</strong><div>${d.categoria || ''}</div><div>${d.status || ''}</div></div>`;
          }).join('');
        }
      } else {
        lista.innerHTML = '<div style="color:#dc2626">Erro ao carregar: ' + (data.error || JSON.stringify(data)) + '</div>';
      }
    } catch (e) {
      lista.innerHTML = '<div style="color:#dc2626">Erro de rede: ' + e.message + '</div>';
    }
  });

});
