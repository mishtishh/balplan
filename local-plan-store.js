class LocalPlanStore {
  constructor(browser) {
    this.browser = browser;
    this.key = 'balplan.draft.v1';
  }

  load() {
    try {
      const saved = this.browser.localStorage.getItem(this.key);
      if (saved === null) return { status: 'missing' };

      const draft = JSON.parse(saved);
      if (!this.isDraft(draft)) return { status: 'error' };
      return { status: 'loaded', draft };
    } catch {
      return { status: 'error' };
    }
  }

  save(draft) {
    try {
      this.browser.localStorage.setItem(this.key, JSON.stringify(draft));
      return 'saved';
    } catch {
      return 'error';
    }
  }

  isDraft(value) {
    return typeof value?.targetText === 'string'
      && Array.isArray(value.works)
      && value.works.every((work) => typeof work?.maximumText === 'string' && typeof work.earnedText === 'string');
  }
}
