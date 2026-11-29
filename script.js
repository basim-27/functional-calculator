const displayEl = document.getElementById("display");
const expressionEl = document.getElementById("expression");
const clearBtn = document.getElementById("clear-btn");
const operatorBtns = document.querySelectorAll(".btn-op[data-operator]");

let currentInput = "0";
let previousInput = null;
let operator = null;
let shouldResetScreen = false;

const opSymbols = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷"
};

function updateDisplay() {
    displayEl.textContent = formatNumber(currentInput);

    const len = displayEl.textContent.length;
    if (len > 11) {
        displayEl.style.fontSize = "2.2rem";
    } else if (len > 8) {
        displayEl.style.fontSize = "2.9rem";
    } else if (len > 6) {
        displayEl.style.fontSize = "3.5rem";
    } else {
        displayEl.style.fontSize = "";
    }

    clearBtn.textContent = currentInput !== "0" || previousInput !== null ? "C" : "AC";
}

function formatNumber(val) {
    if (val === "Error") return "Error";
    if (val.endsWith(".")) {
        const numPart = Number(val.slice(0, -1));
        return isNaN(numPart) ? val : numPart.toLocaleString("en-US") + ".";
    }
    if (val.includes(".")) {
        const [intPart, decPart] = val.split(".");
        const formattedInt = Number(intPart).toLocaleString("en-US");
        return `${formattedInt}.${decPart}`;
    }
    const num = Number(val);
    if (isNaN(num)) return val;
    if (Math.abs(num) >= 1e12) return num.toExponential(4);
    return num.toLocaleString("en-US");
}

function clearActiveOperator() {
    operatorBtns.forEach(btn => btn.classList.remove("active"));
}

function appendNumber(num) {
    if (currentInput === "Error") {
        currentInput = "0";
    }
    if (shouldResetScreen) {
        currentInput = num === "." ? "0." : num;
        shouldResetScreen = false;
        clearActiveOperator();
        updateDisplay();
        return;
    }
    if (num === "." && currentInput.includes(".")) return;
    if (currentInput.replace(/[^0-9]/g, "").length >= 12) return;

    if (currentInput === "0" && num !== ".") {
        currentInput = num;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function chooseOperator(op) {
    if (currentInput === "Error") return;

    if (operator !== null && !shouldResetScreen) {
        calculate();
    }

    previousInput = currentInput;
    operator = op;
    shouldResetScreen = true;
    expressionEl.textContent = `${formatNumber(previousInput)} ${opSymbols[op]}`;

    clearActiveOperator();
    const activeBtn = document.querySelector(`.btn-op[data-operator="${op}"]`);
    if (activeBtn) activeBtn.classList.add("active");
}

function calculate() {
    if (operator === null || previousInput === null) return;

    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    let result;

    switch (operator) {
        case "+":
            result = prev + current;
            break;
        case "-":
            result = prev - current;
            break;
        case "*":
            result = prev * current;
            break;
        case "/":
            if (current === 0) {
                currentInput = "Error";
                previousInput = null;
                operator = null;
                expressionEl.textContent = "";
                clearActiveOperator();
                updateDisplay();
                return;
            }
            result = prev / current;
            break;
    }

    result = Math.round(result * 1e10) / 1e10;
    expressionEl.textContent = `${formatNumber(previousInput)} ${opSymbols[operator]} ${formatNumber(currentInput)} =`;
    currentInput = result.toString();
    operator = null;
    previousInput = null;
    shouldResetScreen = true;
    clearActiveOperator();
    updateDisplay();
}

function clearAll() {
    if (clearBtn.textContent === "C" && currentInput !== "0") {
        currentInput = "0";
        updateDisplay();
        return;
    }
    currentInput = "0";
    previousInput = null;
    operator = null;
    shouldResetScreen = false;
    expressionEl.textContent = "";
    clearActiveOperator();
    updateDisplay();
}

function toggleSign() {
    if (currentInput === "0" || currentInput === "Error") return;
    currentInput = currentInput.startsWith("-") ? currentInput.slice(1) : "-" + currentInput;
    updateDisplay();
}

function applyPercent() {
    if (currentInput === "Error") return;
    const value = parseFloat(currentInput) / 100;
    currentInput = (Math.round(value * 1e10) / 1e10).toString();
    updateDisplay();
}

function deleteLast() {
    if (shouldResetScreen || currentInput === "Error") return;
    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
        currentInput = "0";
    } else {
        currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
}

document.querySelectorAll(".btn-num").forEach(button => {
    button.addEventListener("click", () => appendNumber(button.dataset.number));
});

operatorBtns.forEach(button => {
    button.addEventListener("click", () => chooseOperator(button.dataset.operator));
});

document.querySelector('[data-action="equals"]').addEventListener("click", calculate);
clearBtn.addEventListener("click", clearAll);
document.querySelector('[data-action="sign"]').addEventListener("click", toggleSign);
document.querySelector('[data-action="percent"]').addEventListener("click", applyPercent);

document.addEventListener("keydown", e => {
    if ((e.key >= "0" && e.key <= "9") || e.key === ".") {
        appendNumber(e.key);
    } else if (["+", "-", "*", "/"].includes(e.key)) {
        chooseOperator(e.key);
    } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        calculate();
    } else if (e.key === "Backspace") {
        deleteLast();
    } else if (e.key === "Escape") {
        clearAll();
    } else if (e.key === "%") {
        applyPercent();
    }
});

updateDisplay();