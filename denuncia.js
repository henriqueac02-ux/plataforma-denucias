import express from 'express';
import multer from 'multer';
import { criarDenuncia, enviarAudio, statusDenuncia, marcarUrgencia } from '../controladores/denunciaControlador.js';

const rotas = express.Router();

const pastaUploads = process.env.PASTA_UPLOADS || 'uploads';
const armazenamento = multer.diskStorage({
  destination: (req, file, cb) => cb(null, pastaUploads),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage: armazenamento });

rotas.post('/', criarDenuncia);
rotas.post('/upload-audio/:codigo', upload.single('audio'), enviarAudio);
rotas.get('/status/:codigo', statusDenuncia);
rotas.post('/emergencia/:codigo', marcarUrgencia);

export default rotas;
