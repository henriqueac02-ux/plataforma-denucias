import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

const ALGORITMO = 'aes-256-gcm';
const CHAVE = (process.env.CHAVE_CRIPTO || '').padEnd(32).slice(0,32);

export function criptografar(texto) {
  const iv = crypto.randomBytes(12);
  const cifra = crypto.createCipheriv(ALGORITMO, Buffer.from(CHAVE), iv);

  const criptografado = Buffer.concat([cifra.update(texto, 'utf8'), cifra.final()]);
  const tag = cifra.getAuthTag();

  return Buffer.from(JSON.stringify({
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    dado: criptografado.toString('base64')
  })).toString('base64');
}

export function descriptografar(payloadBase64) {
  if (!payloadBase64) return null;

  try {
    const dados = JSON.parse(Buffer.from(payloadBase64, 'base64').toString('utf8'));

    const iv = Buffer.from(dados.iv, 'base64');
    const tag = Buffer.from(dados.tag, 'base64');
    const textoCript = Buffer.from(dados.dado, 'base64');

    const decifra = crypto.createDecipheriv(ALGORITMO, Buffer.from(CHAVE), iv);
    decifra.setAuthTag(tag);

    const texto = Buffer.concat([decifra.update(textoCript), decifra.final()]);
    return texto.toString('utf8');
  }
  catch (err) {
    console.log('Erro ao descriptografar:', err);
    return null;
  }
}
