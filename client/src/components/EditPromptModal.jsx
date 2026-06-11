import { useState } from 'react';

export default function EditPromptModal({ scene, onSave, onClose }) {
  const [prompt, setPrompt] = useState(scene.image_prompt);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h3>✏️ Editar prompt — Cena {scene.scene_number}</h3>
        <textarea
          rows={8}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          autoFocus
        />
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSave(prompt.trim())}
            disabled={!prompt.trim()}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
