const $ = (id) => document.getElementById(id);

const UNITS = {
    celsius:    { label: "Celsius",    symbol: "°C", toC: (v) => v,                 fromC: (c) => c },
    fahrenheit: { label: "Fahrenheit", symbol: "°F", toC: (v) => (v - 32) * 5 / 9,  fromC: (c) => c * 9 / 5 + 32 },
    kelvin:     { label: "Kelvin",     symbol: "K",  toC: (v) => v - 273.15,        fromC: (c) => c + 273.15 },
};

const THEMES = [
    { name: "freezing", max: 5 },
    { name: "cool",     max: 18 },
    { name: "warm",     max: 30 },
    { name: "hot",      max: Infinity },
];

const ABSOLUTE_ZERO_C = -273.15;
const THEME_CLASSES = THEMES.map((t) => t.name);

const result = $("result");
const numberInput = $("number");
const errorMessage = $("errorMessage");

$("units").insertAdjacentHTML("beforeend", Object.entries(UNITS).map(([key, { label }]) => `
    <div>
        <input type="radio" name="unit" id="${key}" value="${key}">
        <label for="${key}">${label}</label>
    </div>`).join(""));

THEME_CLASSES.forEach((name) => { new Image().src = `images/${name}.jpg`; });

const getSelectedUnit = () => document.querySelector('input[name="unit"]:checked');

const showError = (message = "") => { errorMessage.textContent = message; };

const clearResult = () => {
    result.innerHTML = "";
    result.classList.remove(...THEME_CLASSES);
};

const getInputValue = () => {
    const value = parseFloat(numberInput.value);
    return Number.isFinite(value) ? value : null;
};

const render = (celsius) => {
    const theme = THEMES.find((t) => celsius < t.max).name;
    result.classList.remove(...THEME_CLASSES);
    result.classList.add(theme);

    result.innerHTML = Object.values(UNITS).map(({ label, symbol, fromC }) =>
        `<div class="row"><span>${label}</span><strong>${fromC(celsius).toFixed(2)} ${symbol}</strong></div>`
    ).join("");
};

const convert = (strict = false) => {
    const unit = getSelectedUnit();
    const value = getInputValue();

    if (numberInput.validity.badInput) {
        clearResult();
        return showError("Please enter a valid number");
    }
    if (strict && !unit) return showError("Please select a unit");
    if (strict && value === null) return showError("Please enter a value");
    if (!unit || value === null) { showError(); return clearResult(); }

    const celsius = UNITS[unit.value].toC(value);
    if (celsius < ABSOLUTE_ZERO_C - 1e-9) {
        clearResult();
        return showError("Temperature cannot be below absolute zero");
    }

    showError();
    render(celsius);
};

const reset = () => {
    numberInput.value = "";
    const unit = getSelectedUnit();
    if (unit) unit.checked = false;
    showError();
    clearResult();
};


$("converterForm").addEventListener("submit", (e) => { e.preventDefault(); convert(true); });
$("resetButton").addEventListener("click", reset);
numberInput.addEventListener("input", () => convert());
document.querySelectorAll('input[name="unit"]').forEach((radio) =>
    radio.addEventListener("change", () => convert())
);