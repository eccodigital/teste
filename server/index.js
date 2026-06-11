import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { generateStoryboard, regenerateScene, ValidationError } from './storyboard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.post('/api/storyboard', async (req, res) => {
  try {
    const storyboard = await generateStoryboard(req.body || {});
    res.json(storyboard);
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/storyboard/scene', async (req, res) => {
  try {
    const scene = await regenerateScene(req.body || {});
    res.json(scene);
  } catch (err) {
    handleError(err, res);
  }
});

function handleError(err, res) {
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }
  if (err instanceof Anthropic.AuthenticationError) {
    console.error('Anthropic auth error:', err.message);
    return res.status(500).json({ error: 'Chave da API inválida ou ausente no servidor. Configure ANTHROPIC_API_KEY.' });
  }
  if (err instanceof Anthropic.RateLimitError) {
    return res.status(429).json({ error: 'Muitas solicitações. Aguarde alguns segundos e tente novamente.' });
  }
  if (err instanceof Anthropic.APIError) {
    console.error('Anthropic API error:', err.status, err.message);
    return res.status(502).json({ error: 'O serviço de IA está indisponível no momento. Tente novamente.' });
  }
  console.error('Storyboard error:', err);
  res.status(500).json({ error: err.message || 'Erro ao gerar o storyboard. Tente novamente.' });
}

// Serve the built frontend in production (client/dist)
const distDir = path.resolve(__dirname, '../client/dist');
app.use(express.static(distDir));
app.get(/^\/(?!api\/).*/, (_req, res, next) => {
  res.sendFile(path.join(distDir, 'index.html'), (err) => err && next());
});

app.listen(PORT, () => {
  console.log(`🎬 Storyboard server rodando em http://localhost:${PORT}`);
});
