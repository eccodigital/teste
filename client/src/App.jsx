import StoryboardDirector from './components/StoryboardDirector.jsx';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🎬 Cinema Director</h1>
        <p>
          Descreva sua ideia e a IA pensa como diretora de cinema — narrativa, fotografia,
          composição e enquadramento — entregando até 10 cenas com prompts prontos para
          Midjourney, Flux, Kling, Seedance, Veo e Runway.
        </p>
      </header>
      <StoryboardDirector />
    </div>
  );
}
