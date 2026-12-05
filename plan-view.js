class PlanView {
  constructor(document) {
    this.document = document;
    this.form = document.querySelector('#plan-form');
    this.works = document.querySelector('#works');
    this.template = document.querySelector('#work-template');
    this.addButton = document.querySelector('#add-work');
    this.target = document.querySelector('#target');
    this.result = document.querySelector('#result');
    this.storageWarning = document.querySelector('#storage-warning');
    this.nextId = 1;
    this.numberFormat = new Intl.NumberFormat('uk-UA');
  }

  bind(controller) {
    this.addButton.addEventListener('click', () => {
      const work = this.appendWork({ maximumText: '', earnedText: '' });
      this.numberRows();
      controller.edit(this.readDraft());
      work.querySelector('[data-field="maximum"]').focus();
    });
    this.works.addEventListener('click', (event) => {
      const button = event.target.closest('.remove');
      if (!button) return;
      const work = button.closest('.work');
      const next = work.nextElementSibling;
      work.remove();
      this.numberRows();
      controller.edit(this.readDraft());
      (next?.querySelector('[data-field="maximum"]') ?? this.addButton).focus();
    });
    this.form.addEventListener('input', () => controller.edit(this.readDraft()));
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      controller.calculate();
    });
  }

  renderForm(draft) {
    this.works.replaceChildren();
    draft.works.forEach((work) => this.appendWork(work));
    this.numberRows();
    this.target.value = draft.targetText;
  }

  appendWork(work) {
    const row = this.template.content.firstElementChild.cloneNode(true);
    const id = this.nextId++;
    for (const field of ['maximum', 'earned']) {
      const input = row.querySelector(`[data-field="${field}"]`);
      input.id = `work-${id}-${field}`;
      input.value = work[`${field}Text`];
      input.previousElementSibling.htmlFor = input.id;
      const error = input.nextElementSibling;
      error.id = `${input.id}-error`;
      input.setAttribute('aria-describedby', field === 'earned' ? `earned-hint ${error.id}` : error.id);
    }
    this.works.append(row);
    return row;
  }

  numberRows() {
    Array.from(this.works.children).forEach((row, index) => {
      row.querySelector('legend').textContent = `Робота ${index + 1}`;
      row.querySelector('.remove').setAttribute('aria-label', `Видалити роботу ${index + 1}`);
    });
  }

  readDraft() {
    return {
      targetText: this.target.value,
      works: Array.from(this.works.children, (row) => ({
        maximumText: row.querySelector('[data-field="maximum"]').value,
        earnedText: row.querySelector('[data-field="earned"]').value,
      })),
    };
  }

  clearErrors() {
    for (const error of this.form.querySelectorAll('.error')) {
      error.textContent = '';
      error.hidden = true;
    }
    for (const input of this.form.querySelectorAll('[aria-invalid]')) {
      input.removeAttribute('aria-invalid');
    }
    this.document.querySelector('#form-summary').textContent = '';
  }

  showErrors(errors) {
    let focus;
    for (const { field, row, message } of errors) {
      let input;
      let error;
      if (field === 'works') {
        error = this.document.querySelector('#list-error');
        focus ??= this.addButton;
      } else if (field === 'target') {
        input = this.target;
        error = this.document.querySelector('#target-error');
      } else {
        input = this.works.children[row].querySelector(`[data-field="${field}"]`);
        error = input.nextElementSibling;
      }
      if (input) {
        input.setAttribute('aria-invalid', 'true');
        focus ??= input;
      }
      error.textContent = message;
      error.hidden = false;
    }
    this.document.querySelector('#form-summary').textContent = 'Розрахунок не виконано. Перевірте введені дані.';
    focus?.focus();
  }

  clearResult() {
    this.result.hidden = true;
  }

  showStorageWarning() {
    this.storageWarning.hidden = false;
  }

  clearStorageWarning() {
    this.storageWarning.hidden = true;
  }

  showResult(result) {
    const labels = {
      achieved: 'Ціль досягнута',
      reachable: 'Ціль досяжна',
      unreachable: 'Ціль недосяжна',
    };
    const status = this.document.querySelector('#goal-status');
    status.dataset.status = result.status;
    status.textContent = labels[result.status];

    const metrics = {
      earned: result.earned,
      remaining: result.remaining,
      'possible-max': result.possibleMax,
      needed: result.needed,
    };
    for (const [id, value] of Object.entries(metrics)) {
      this.document.getElementById(id).textContent = this.numberFormat.format(value);
    }
    const shortfall = this.document.querySelector('#shortfall');
    shortfall.hidden = result.shortfall === null;
    shortfall.textContent = result.shortfall === null ? ''
      : `Навіть за можливого максимуму бракуватиме балів: ${this.numberFormat.format(result.shortfall)}.`;
    this.result.hidden = false;
    this.result.scrollIntoView({ block: 'nearest' });
  }
}
