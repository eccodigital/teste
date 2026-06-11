import { useState } from 'react';
import { copyToClipboard } from '../clipboard.js';

export default function ExportButtons({ storyboard }) {
  const [copiedAll, setCopiedAll] = useState(false);

  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const slug = (storyboard.title || 'storyboard')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  function exportJson() {
    download(`${slug}.json`, JSON.stringify(storyboard, null, 2), 'application/json');
  }

  function formatPrompts() {
    const header = [
      `STORYBOARD: ${storyboard.title}`,
      `LOGLINE: ${storyboard.logline}`,
      `TOM: ${storyboard.tone}`,
      `PALETA: ${storyboard.color_palette}`,
      `HERO SHOT: Cena ${storyboard.hero_shot_scene}`,
      '',
    ].join('\n');
    const scenes = storyboard.scenes
      .map((s) => `${s.scene_number}. [${s.scene_title}]${s.scene_number === storyboard.hero_shot_scene ? ' ⭐ HERO SHOT' : ''}\n${s.image_prompt}`)
      .join('\n\n');
    return header + scenes + '\n';
  }

  function exportText() {
    download(`${slug}-prompts.txt`, formatPrompts(), 'text/plain;charset=utf-8');
  }

  async function copyAllPrompts() {
    const ok = await copyToClipboard(
      storyboard.scenes.map((s) => `${s.scene_number}. ${s.image_prompt}`).join('\n\n'),
    );
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  }

  return (
    <div className="export-buttons">
      <span className="export-label">Exportar Storyboard:</span>
      <button type="button" className="btn btn-ghost" onClick={exportJson}>💾 JSON</button>
      <button type="button" className="btn btn-ghost" onClick={exportText}>📄 Texto (prompts)</button>
      <button type="button" className="btn btn-ghost" onClick={copyAllPrompts}>
        {copiedAll ? '✅ Copiado!' : '📋 Copiar todos os prompts'}
      </button>
    </div>
  );
}
