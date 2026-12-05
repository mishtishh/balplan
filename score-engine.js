class ScoreEngine {
  evaluate(draft) {
    const errors = [];
    let earned = 0n;
    let remaining = 0n;
    let total = 0n;

    if (draft.works.length === 0) {
      errors.push({ field: 'works', message: 'Додайте щонайменше одну роботу.' });
    }

    draft.works.forEach((work, row) => {
      const maximum = this.parse(work.maximumText);
      const scoreText = work.earnedText.trim();
      const score = this.parse(scoreText);

      if (maximum === null || maximum === 0n) {
        errors.push({ row, field: 'maximum', message: 'Введіть ціле число більше за 0.' });
      }
      if (scoreText !== '' && (score === null || (maximum !== null && maximum > 0n && score > maximum))) {
        errors.push({ row, field: 'earned', message: 'Введіть цілий бал від 0 до максимуму або залиште поле порожнім.' });
      }
      if (maximum !== null && maximum > 0n) {
        total += maximum;
        if (scoreText === '') {
          remaining += maximum;
        } else if (score !== null) {
          earned += score;
        }
      }
    });

    const target = this.parse(draft.targetText);
    const hasCompleteMaximums = draft.works.length > 0
      && !errors.some(({ field }) => field === 'maximum');
    if (target === null) {
      errors.push({ field: 'target', message: 'Введіть ціле число від 0.' });
    } else if (hasCompleteMaximums && target > total) {
      errors.push({ field: 'target', message: 'Ціль перевищує суму максимумів усіх робіт.' });
    }
    if (errors.length > 0) return { errors };

    const possibleMax = earned + remaining;
    const needed = target > earned ? target - earned : 0n;
    let status = 'reachable';
    let shortfall = null;
    if (needed === 0n) {
      status = 'achieved';
    } else if (needed > remaining) {
      status = 'unreachable';
      shortfall = needed - remaining;
    }
    return { result: { earned, remaining, possibleMax, needed, status, shortfall } };
  }

  parse(text) {
    const digits = text.trim();
    return /^\d+$/.test(digits) ? BigInt(digits) : null;
  }
}
