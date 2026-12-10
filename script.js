const display = document.querySelector('#display');
const expression = document.querySelector('#expression');
const buttons = document.querySelectorAll('.key');

let current = '0';
let firstValue = null;
let operator = null;
let waitingForOperand = false;
let justCalculated = false;

const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function formatNumber(value) {
  if (value === 'Error') return value;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 'Error';
  return Number.isInteger(numeric)
    ? numeric.toLocaleString('en-US')
    : Number(numeric.toPrecision(12)).toLocaleString('en-US', { maximumFractionDigits: 10 });
}

function updateDisplay() { display.textContent = formatNumber(current); }
function updateExpression() {
  expression.textContent = operator && firstValue !== null ? `${formatNumber(firstValue)} ${symbols[operator]}` : '\u00a0';
}

function inputDigit(digit) {
  if (current === 'Error' || waitingForOperand || justCalculated) {
    current = digit;
    waitingForOperand = false;
    justCalculated = false;
  } else current = current === '0' ? digit : current + digit;
}

function inputDecimal() {
  if (waitingForOperand || justCalculated || current === 'Error') {
    current = '0.';
    waitingForOperand = false;
    justCalculated = false;
  } else if (!current.includes('.')) current += '.';
}

function calculate(a, b, op) {
  const x = Number(a), y = Number(b);
  if (op === '+') return x + y;
  if (op === '-') return x - y;
  if (op === '*') return x * y;
  if (op === '/') return y === 0 ? 'Error' : x / y;
}

function chooseOperator(nextOperator) {
  if (current === 'Error') return clear();
  const inputValue = Number(current);
  if (operator && !waitingForOperand) {
    current = String(calculate(firstValue, inputValue, operator));
    firstValue = Number(current);
  } else if (firstValue === null) firstValue = inputValue;
  operator = nextOperator;
  waitingForOperand = true;
  justCalculated = false;
}

function equals() {
  if (!operator || waitingForOperand) return;
  const result = calculate(firstValue, Number(current), operator);
  expression.textContent = `${formatNumber(firstValue)} ${symbols[operator]} ${formatNumber(current)} =`;
  current = String(result);
  firstValue = null;
  operator = null;
  waitingForOperand = true;
  justCalculated = true;
}

function clear() { current = '0'; firstValue = null; operator = null; waitingForOperand = false; justCalculated = false; expression.textContent = '\u00a0'; }
function toggleSign() { if (current !== '0' && current !== 'Error') current = String(Number(current) * -1); }
function percent() { if (current !== 'Error') current = String(Number(current) / 100); }

function handleInput(value, action) {
  if (action === 'clear') clear();
  else if (action === 'sign') toggleSign();
  else if (action === 'percent') percent();
  else if (action === 'equals') equals();
  else if ('+-*/'.includes(value)) chooseOperator(value);
  else if (value === '.') inputDecimal();
  else inputDigit(value);
  updateDisplay();
  if (!justCalculated) updateExpression();
}

buttons.forEach(button => button.addEventListener('click', () => handleInput(button.dataset.value, button.dataset.action)));

document.addEventListener('keydown', event => {
  const key = event.key;
  let button = [...buttons].find(b => b.dataset.value === key);
  if (key === 'Enter' || key === '=') button = document.querySelector('[data-action="equals"]');
  if (key === 'Escape' || key.toLowerCase() === 'c') button = document.querySelector('[data-action="clear"]');
  if (key === 'Backspace') { current = current.length > 1 ? current.slice(0, -1) : '0'; updateDisplay(); return; }
  if (button) { event.preventDefault(); button.classList.add('pressed'); setTimeout(() => button.classList.remove('pressed'), 120); handleInput(button.dataset.value, button.dataset.action); }
});

updateDisplay();
