import { MILESTONES, PRIZES } from './data';

export const calcPrize = (correctCount, reason) => {
  if (reason === 'win') return PRIZES[PRIZES.length - 1];
  if (reason === 'quit') return correctCount > 0 ? PRIZES[correctCount - 1] : 0;
  const passed = MILESTONES.filter((m) => m <= correctCount);
  return passed.length > 0 ? PRIZES[Math.max(...passed) - 1] : 0;
};

export const pickHidden = (answer) => {
  const wrongs = [0, 1, 2, 3].filter((i) => i !== answer);
  return [...wrongs].sort(() => Math.random() - 0.5).slice(0, 2);
};

export const calcAudience = (answer, hidden) => {
  const wrongs = [0, 1, 2, 3].filter((i) => i !== answer && !hidden.includes(i));
  const n = wrongs.length;
  if (n === 0) {
    const r = [0, 0, 0, 0];
    r[answer] = 100;
    return r;
  }
  const minCorrect = n === 1 ? 51 : 40; 
  const correct = minCorrect + Math.floor(Math.random() * (71 - minCorrect));
  const rest = 100 - correct;

  const build = (random) => {
    const result = [0, 0, 0, 0];
    result[answer] = correct;
    let remaining = rest;
    wrongs.forEach((idx, k) => {
      let part;
      if (k === n - 1) part = remaining;
      else if (random) part = Math.floor(Math.random() * (remaining + 1));
      else part = Math.floor(rest / n);
      result[idx] = part;
      remaining -= part;
    });
    return result;
  };

  for (let t = 0; t < 50; t++) {
    const r = build(true);
    if (wrongs.every((i) => r[i] < correct)) return r;
  }
  return build(false);
};