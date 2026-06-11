import { useState } from 'react';
import { copyToClipboard } from '../clipboard.js';

export default function SceneCard({
  scene, isHero, isFirst, isLast, regenerating, busy,
  onRegenerate, onMoveUp, onMoveDown, onEdit, onDelete,
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const ok = await copyToClipboard(scene.image_prompt);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <article className={`scene-card${isHero ? ' hero-shot' : ''}${regenerating ? ' regenerating' : ''}`}>
      <header className="scene-card-header">
        <h3>
          CENA {String(scene.scene_number).padStart(2, '0')} — {scene.scene_title}
        </h3>
        {isHero && <span className="hero-badge">⭐ HERO SHOT</span>}
      </header>

      <p className="directors-note">🎬 {scene.directors_note}</p>

      <dl className="scene-specs">
        <div><dt>📐 Shot</dt><dd>{scene.shot_type}</dd></div>
        <div><dt>🎥 Camera</dt><dd>{scene.camera_movement}</dd></div>
        <div><dt>🔭 Lens</dt><dd>{scene.lens}</dd></div>
        <div><dt>🌫 DOF</dt><dd>{scene.depth_of_field}</dd></div>
        <div><dt>💡 Lighting</dt><dd>{scene.lighting}</dd></div>
        <div><dt>🖼 Composição</dt><dd>{scene.composition}</dd></div>
        <div><dt>🎨 Grade</dt><dd>{scene.color_grade}</dd></div>
        <div><dt>🌤 Atmosfera</dt><dd>{scene.atmosphere}</dd></div>
        <div><dt>⏱ Duração</dt><dd>{scene.duration_seconds}s</dd></div>
      </dl>

      <div className="image-prompt">
        <div className="image-prompt-label">
          <span>IMAGE PROMPT (English)</span>
          <button type="button" className="btn btn-small" onClick={handleCopy}>
            {copied ? '✅ Copiado!' : '📋 Copiar'}
          </button>
        </div>
        <p>{scene.image_prompt}</p>
      </div>

      <footer className="scene-actions">
        <button type="button" className="btn btn-small" onClick={onRegenerate} disabled={busy}>
          {regenerating ? '⏳ Regenerando...' : '🔁 Regenerar'}
        </button>
        <button type="button" className="btn btn-small" onClick={onMoveUp} disabled={isFirst || busy} title="Mover para cima">
          ⬆️
        </button>
        <button type="button" className="btn btn-small" onClick={onMoveDown} disabled={isLast || busy} title="Mover para baixo">
          ⬇️
        </button>
        <button type="button" className="btn btn-small" onClick={onEdit} disabled={busy}>
          ✏️ Editar
        </button>
        <button type="button" className="btn btn-small btn-danger" onClick={onDelete} disabled={busy}>
          🗑️ Excluir
        </button>
      </footer>
    </article>
  );
}
