// Screenshot scenes behind ?shot=cover|market|dawn|ferry. Each one is a real mid-hunt moment:
// some differences already ringed in gold, several still hiding, the remaining counter honest,
// and (in market) a hint ring pulsing where the player asked for help.

export function stageShot(name) {
  switch (name) {
    case 'market':
      return { level: 1, found: ['window', 'fruit', 'clock'], hint: 'reflection',
               timeLeft: 88, score: 310, mistakes: 1, hintsLeft: 2 };
    case 'dawn':
      return { level: 2, found: ['moon', 'awning', 'sail', 'gull', 'window'],
               wrong: { panel: 1, x: 180, y: 250 },
               timeLeft: 64, score: 560, mistakes: 2, hintsLeft: 1 };
    case 'ferry':
      return { level: 2, found: ['smoke', 'sign'], cursor: { panel: 0, x: 548, y: 428 },
               timeLeft: 101, score: 210, mistakes: 0, hintsLeft: 3 };
    case 'cover':
    default:
      return { level: 0, found: ['moon', 'lantern', 'cat'],
               timeLeft: 107, score: 340, mistakes: 1, hintsLeft: 3 };
  }
}
