const previousOperandText = document.getElementById('previous-operand');
const currentOperandText = document.getElementById('current-operand');
const buttons = document.querySelectorAll('.btn');

let currentOperand = '0';
let previousOperand = '';
let operation = undefined;
let shouldResetScreen = false;

const operatorSymbols = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷'
};

function updateDisplay() {
  currentOperandText.textContent = currentOperand;
  if (operation != null) {
    previousOperandText.textContent = `${previousOperand} ${operatorSymbols[operation]}`;
  } else {
    previousOperandText.textContent = '';
  }
}

function clear() {
  currentOperand = '0';
  previousOperand = '';
  operation = undefined;
  shouldResetScreen = false;
  updateDisplay();
}

function deleteDigit() {
  if (shouldResetScreen || currentOperand === 'Error') {
    clear();
    return;
  }
  currentOperand = currentOperand.slice(0, -1) || '0';
  updateDisplay();
}

function appendNumber(number) {
  if (shouldResetScreen || currentOperand === 'Error') {
    currentOperand = '';
    shouldResetScreen = false;
  }
  if (number === '.' && currentOperand.includes('.')) return;
  if (currentOperand === '0' && number !== '.') {
    currentOperand = number;
  } else if (currentOperand === '' && number === '.') {
    currentOperand = '0.';
  } else {
    currentOperand += number;
  }
  updateDisplay();
}

function chooseOperation(op) {
  if (currentOperand === 'Error') return;
  if (currentOperand === '' && previousOperand !== '') {
    operation = op;
    updateDisplay();
    return;
  }
  if (previousOperand !== '') {
    compute();
  }
  operation = op;
  previousOperand = currentOperand;
  currentOperand = '';
  shouldResetScreen = false;
  updateDisplay();
}

function compute() {
  const prev = parseFloat(previousOperand);
  const curr = parseFloat(currentOperand);
  if (isNaN(prev) || isNaN(curr)) return;

  let result;
  switch (operation) {
    case '+':
      result = prev + curr;
      break;
    case '-':
      result = prev - curr;
      break;
    case '*':
      result = prev * curr;
      break;
    case '/':
      if (curr === 0) {
        currentOperand = 'Error';
        previousOperand = '';
        operation = undefined;
        shouldResetScreen = true;
        updateDisplay();
        return;
      }
      result = prev / curr;
      break;
    default:
      return;
  }

  currentOperand = (Math.round(result * 1e10) / 1e10).toString();
  operation = undefined;
  previousOperand = '';
  shouldResetScreen = true;
  updateDisplay();
}

function applyPercent() {
  const curr = parseFloat(currentOperand);
  if (isNaN(curr)) return;
  currentOperand = (Math.round((curr / 100) * 1e10) / 1e10).toString();
  updateDisplay();
}

// Button click support
buttons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.number !== undefined) {
      appendNumber(button.dataset.number);
    } else if (button.dataset.operator !== undefined) {
      chooseOperation(button.dataset.operator);
    } else if (button.dataset.action === 'clear') {
      clear();
    } else if (button.dataset.action === 'delete') {
      deleteDigit();
    } else if (button.dataset.action === 'percent') {
      applyPercent();
    } else if (button.dataset.action === 'equals') {
      compute();
    }
  });
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || e.key === '.') appendNumber(e.key);
  if (['+', '-', '*', '/'].includes(e.key)) chooseOperation(e.key);
  if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    compute();
  }
  if (e.key === 'Backspace') deleteDigit();
  if (e.key === 'Escape') clear();
  if (e.key === '%') applyPercent();
});