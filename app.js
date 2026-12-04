class PlanController {
  constructor(view, engine, store) {
    this.view = view;
    this.engine = engine;
    this.store = store;
    this.draft = { targetText: '', works: [] };
  }

  open() {
    const loaded = this.store.load();
    if (loaded.status === 'loaded') this.draft = loaded.draft;
    if (loaded.status === 'error') this.view.showStorageWarning();
    this.view.renderForm(this.draft);
  }

  edit(nextDraft) {
    this.draft = nextDraft;
    this.view.clearResult();
    this.view.clearErrors();
    if (this.store.save(this.draft) === 'saved') {
      this.view.clearStorageWarning();
    } else {
      this.view.showStorageWarning();
    }
  }

  calculate() {
    this.view.clearErrors();
    const evaluation = this.engine.evaluate(this.draft);
    if (evaluation.errors) {
      this.view.clearResult();
      this.view.showErrors(evaluation.errors);
    } else {
      this.view.showResult(evaluation.result);
    }
  }
}

const view = new PlanView(document);
const controller = new PlanController(view, new ScoreEngine(), new LocalPlanStore(window));
view.bind(controller);
controller.open();
