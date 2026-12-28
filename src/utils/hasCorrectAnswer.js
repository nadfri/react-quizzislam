export function hasCorrectAnswer({ choix, reponse }) {
  const answer = choix?.[Number(reponse) - 1];
  return typeof answer === 'string' && answer.trim() !== '';
}
