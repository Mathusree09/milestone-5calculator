/**
 * Adds two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function add(a, b) {
  return a + b;
}

/**
 * Subtracts the second number from the first.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function subtract(a, b) {
  return a - b;
}

/**
 * Multiplies two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function multiply(a, b) {
  return a * b;
}

/**
 * Divides the first number by the second.
 * Throws an error if the divisor is zero.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function divide(a, b) {
  if (b === 0) {
    throw new RangeError('Cannot divide by zero.');
  }
  return a / b;
}

const OP_SYMBOLS = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

/**
 * Validates and converts an <input> element value into a finite number.
 * @param {HTMLInputElement} inputEl
 * @param {string} fieldName
 * @returns {{ ok: true, value: number } | { ok: false, reason: 'non-numeric' | 'blank', message: string }}
 */
function parseInputNumber(inputEl, fieldName) {
  if (inputEl.validity && inputEl.validity.badInput) {
    return {
      ok: false,
      reason: 'non-numeric',
      message: `${fieldName} contains a non-numeric value. Please enter a valid number.`,
    };
  }

  const raw = inputEl.value.trim();
  if (raw === '') {
    return {
      ok: false,
      reason: 'blank',
      message: `Please enter a value for ${fieldName}.`,
    };
  }

  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return {
      ok: false,
      reason: 'non-numeric',
      message: `${fieldName} must be a finite numeric value.`,
    };
  }

  return { ok: true, value };
}

/**
 * Formats a numeric value cleanly for display, avoiding -0 and tiny float drift.
 * @param {number} num
 * @returns {string}
 */
function formatNumber(num) {
  const normalizedZero = Object.is(num, -0) ? 0 : num;
  if (Number.isInteger(normalizedZero)) {
    return String(normalizedZero);
  }
  return String(Number(normalizedZero.toPrecision(12)));
}

const inputA = document.getElementById('a');
const inputB = document.getElementById('b');
const operationsEl = document.getElementById('operations');
const resultEl = document.getElementById('result');
const resultPanelEl = document.getElementById('result-panel');
const resultLabelEl = document.getElementById('result-label');

function showResult(message) {
  resultPanelEl.classList.remove('is-error');
  resultPanelEl.classList.add('is-success');
  resultLabelEl.textContent = 'Result';
  resultEl.textContent = message;
}

function showError(message) {
  resultPanelEl.classList.remove('is-success');
  resultPanelEl.classList.add('is-error');
  resultLabelEl.textContent = 'Error';
  resultEl.textContent = message;
}

function setActiveButton(activeBtn) {
  const buttons = operationsEl.querySelectorAll('button[data-op]');
  buttons.forEach((btn) => {
    btn.classList.toggle('is-active', btn === activeBtn);
  });
}

operationsEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-op]');
  if (!button) return;

  const op = button.dataset.op;
  setActiveButton(button);

  const parsedA = parseInputNumber(inputA, 'First number');
  const parsedB = parseInputNumber(inputB, 'Second number');

  if (!parsedA.ok && !parsedB.ok) {
    if (parsedA.reason === 'blank' && parsedB.reason === 'blank') {
      showError('Please enter both numbers before choosing an operation.');
    } else if (parsedA.reason === 'non-numeric' || parsedB.reason === 'non-numeric') {
      showError('Please enter valid numeric values in both fields.');
    } else {
      showError(parsedA.message);
    }
    return;
  }

  if (!parsedA.ok) {
    showError(parsedA.message);
    return;
  }

  if (!parsedB.ok) {
    showError(parsedB.message);
    return;
  }

  const numA = parsedA.value;
  const numB = parsedB.value;
  let output;

  switch (op) {
    case '+':
      output = add(numA, numB);
      break;
    case '-':
      output = subtract(numA, numB);
      break;
    case '*':
      output = multiply(numA, numB);
      break;
    case '/':
      if (numB === 0) {
        showError('Cannot divide by zero. Please enter a non-zero second number.');
        return;
      }
      output = divide(numA, numB);
      break;
    default:
      showError('Unsupported operation.');
      return;
  }

  if (!Number.isFinite(output)) {
    showError('The calculation result is too large to display as a finite number.');
    return;
  }

  const symbol = OP_SYMBOLS[op] || op;
  showResult(`${formatNumber(numA)} ${symbol} ${formatNumber(numB)} = ${formatNumber(output)}`);
});
