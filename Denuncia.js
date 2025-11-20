import mongoose from 'mongoose';

const EsquemaDenuncia = new mongoose.Schema({
  codigo: { type: String, unique: true, index: true },
  texto_criptografado: { type: String },
  transcricao_criptografada: { type: String },
  categoria: { type: String },
  urgencia: { type: String },
  status: { type: String, default: 'recebido' },
  caminho_audio: { type: String },
  criado_em: { type: Date, default: Date.now }
});

export default mongoose.model('Denuncia', EsquemaDenuncia);
