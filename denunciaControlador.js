import Denuncia from '../modelos/Denuncia.js';
import { criptografar, descriptografar } from '../servicos/criptografia.js';
import { classificarTexto } from '../servicos/ia.js';
import { transcreverAudio } from '../servicos/stt.js';
import { v4 as uuidv4 } from 'uuid';

export async function criarDenuncia(req, res) {
  try {
    const { texto } = req.body;
    const codigo = uuidv4().split('-')[0];

    const nova = new Denuncia({ codigo });

    if (texto) {
      nova.texto_criptografado = criptografar(texto);
      const cls = classificarTexto(texto);
      nova.categoria = cls.categoria;
      nova.urgencia = cls.urgencia;
      nova.status = 'processado';
    } else {
      nova.status = 'aguardando_audio';
    }

    await nova.save();
    return res.json({ codigo, status: nova.status });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
}

export async function enviarAudio(req, res) {
  try {
    const { codigo } = req.params;
    const arquivo = req.file;

    if (!arquivo) return res.status(400).json({ erro: 'Nenhum arquivo enviado.' });

    const denuncia = await Denuncia.findOne({ codigo });
    if (!denuncia) return res.status(404).json({ erro: 'Denúncia não encontrada.' });

    denuncia.caminho_audio = arquivo.path;

    const transcricao = await transcreverAudio(arquivo.path);
    denuncia.transcricao_criptografada = criptografar(transcricao);

    const cls = classificarTexto(transcricao);
    denuncia.categoria = cls.categoria;
    denuncia.urgencia = cls.urgencia;
    denuncia.status = 'processado';

    await denuncia.save();

    res.json({ mensagem: 'Áudio salvo e processado.', codigo });
  }
  catch (err) {
    console.log(err);
    res.status(500).json({ erro: 'Erro interno.' });
  }
}

export async function statusDenuncia(req, res) {
  const { codigo } = req.params;

  const denuncia = await Denuncia.findOne({ codigo });
  if (!denuncia) return res.status(404).json({ erro: 'Denúncia não encontrada.' });

  return res.json({
    codigo,
    status: denuncia.status,
    categoria: denuncia.categoria,
    urgencia: denuncia.urgencia,
    texto: descriptografar(denuncia.texto_criptografado),
    transcricao: descriptografar(denuncia.transcricao_criptografada),
    caminho_audio: denuncia.caminho_audio
  });
}

export async function marcarUrgencia(req, res) {
  const { codigo } = req.params;

  const denuncia = await Denuncia.findOne({ codigo });
  if (!denuncia) return res.status(404).json({ erro: 'Denúncia não encontrada.' });

  denuncia.urgencia = 'Alta';
  denuncia.status = 'URGENTE';
  await denuncia.save();

  return res.json({ codigo, status: denuncia.status, urgencia: denuncia.urgencia });
}
