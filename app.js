class PlanController {
  constructor(view, engine) {
    this.view = view;
    this.engine = engine;
    this.draft = { targetText: '', works: [] };
  }

  open() {
    this.view.renderForm(this.draft);
  }

  edit(nextDraft) {
    this.draft = nextDraft;
    this.view.clearResult();
    this.view.clearErrors();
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
const controller = new PlanController(view, new ScoreEngine());
view.bind(controller);
controller.open();
