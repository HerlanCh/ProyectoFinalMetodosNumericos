// Variables globales para los gráficos
let lagrangeChart, biseccionChart, simpsonChart;

// Configuración global de Chart.js para el tema oscuro
Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';
Chart.defaults.font.family = "'Inter', sans-serif";

// Sistema de pestañas
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        // Remover clase active de todas las pestañas y contenidos
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.content-area').forEach(c => c.classList.remove('active'));

        // Agregar clase active a la pestaña clickeada y su contenido
        tab.classList.add('active');
        const tabId = tab.getAttribute('data-tab');
        document.getElementById(tabId).classList.add('active');

        // Redibujar gráficos cuando se cambia de pestaña
        setTimeout(() => {
            if (tabId === 'lagrange' && window.lagrangeChart) {
                window.lagrangeChart.resize();
            } else if (tabId === 'biseccion' && window.biseccionChart) {
                window.biseccionChart.resize();
            } else if (tabId === 'simpson' && window.simpsonChart) {
                window.simpsonChart.resize();
            }
        }, 100);
    });
});

// Inicializar puntos de interpolación
function initializeLagrangePoints() {
    const pointCount = document.getElementById('point-count').value;
    const container = document.getElementById('lagrange-points');
    container.innerHTML = '';

    // Puntos por defecto para temperatura durante el día
    const defaultPoints = [
        { x: 8, y: 18 },
        { x: 12, y: 23 },
        { x: 16, y: 25 },
        { x: 20, y: 20 },
        { x: 24, y: 16 }
    ];

    for (let i = 0; i < pointCount; i++) {
        const pointDiv = document.createElement('div');
        pointDiv.className = 'point-input';

        const xLabel = document.createElement('label');
        xLabel.textContent = `x${i + 1}:`;

        const xInput = document.createElement('input');
        xInput.type = 'number';
        xInput.className = 'point-x';
        xInput.step = '0.1';
        xInput.value = defaultPoints[i] ? defaultPoints[i].x : i * 5 + 5;

        const yLabel = document.createElement('label');
        yLabel.textContent = `y${i + 1}:`;

        const yInput = document.createElement('input');
        yInput.type = 'number';
        yInput.className = 'point-y';
        yInput.step = '0.1';
        yInput.value = defaultPoints[i] ? defaultPoints[i].y : 10 + i * 3;

        pointDiv.appendChild(xLabel);
        pointDiv.appendChild(xInput);
        pointDiv.appendChild(yLabel);
        pointDiv.appendChild(yInput);
        container.appendChild(pointDiv);
    }

    // Actualizar gráfico
    updateLagrangeChart();
}

// Añadir punto de interpolación
document.getElementById('add-point').addEventListener('click', () => {
    const pointCountSelect = document.getElementById('point-count');
    let currentCount = parseInt(pointCountSelect.value);
    if (currentCount < 8) {
        pointCountSelect.value = currentCount + 1;
        initializeLagrangePoints();
    }
});

// Cambiar número de puntos
document.getElementById('point-count').addEventListener('change', initializeLagrangePoints);

// Seleccionar ejemplo práctico
document.getElementById('example-select').addEventListener('change', function () {
    const example = this.value;

    if (example === 'temperature') {
        // Temperatura durante el día
        document.getElementById('point-count').value = 5;
        initializeLagrangePoints();
        document.getElementById('lagrange-x').value = 14.5;
        document.querySelector('.problem-context').textContent =
            "Aplicación práctica: Estimar la temperatura a una hora específica basándose en mediciones horarias de un día.";
    } else if (example === 'sales') {
        // Ventas durante el mes
        document.getElementById('point-count').value = 4;
        initializeLagrangePoints();

        // Cambiar valores de puntos para ventas
        const xInputs = document.querySelectorAll('.point-x');
        const yInputs = document.querySelectorAll('.point-y');

        if (xInputs.length >= 4) {
            xInputs[0].value = 5; yInputs[0].value = 120;
            xInputs[1].value = 10; yInputs[1].value = 200;
            xInputs[2].value = 15; yInputs[2].value = 180;
            xInputs[3].value = 20; yInputs[3].value = 250;
        }

        document.getElementById('lagrange-x').value = 12;
        document.querySelector('.problem-context').textContent =
            "Aplicación práctica: Estimar las ventas en un día específico del mes.";
    } else if (example === 'growth') {
        // Crecimiento de cultivo
        document.getElementById('point-count').value = 3;
        initializeLagrangePoints();

        // Cambiar valores de puntos para crecimiento
        const xInputs = document.querySelectorAll('.point-x');
        const yInputs = document.querySelectorAll('.point-y');

        if (xInputs.length >= 3) {
            xInputs[0].value = 10; yInputs[0].value = 15;
            xInputs[1].value = 20; yInputs[1].value = 35;
            xInputs[2].value = 30; yInputs[2].value = 60;
        }

        document.getElementById('lagrange-x').value = 25;
        document.querySelector('.problem-context').textContent =
            "Aplicación práctica: Estimar la altura de un cultivo en un día específico.";
    }

    updateLagrangeChart();
});

// Interpolación de Lagrange
function lagrangeInterpolation(points, x) {
    let result = 0;
    let n = points.length;

    for (let i = 0; i < n; i++) {
        let term = points[i].y;
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                term *= (x - points[j].x) / (points[i].x - points[j].x);
            }
        }
        result += term;
    }

    return result;
}

// Calcular interpolación
document.getElementById('calculate-lagrange').addEventListener('click', () => {
    // Obtener puntos
    const xInputs = document.querySelectorAll('.point-x');
    const yInputs = document.querySelectorAll('.point-y');
    const points = [];

    for (let i = 0; i < xInputs.length; i++) {
        const x = parseFloat(xInputs[i].value);
        const y = parseFloat(yInputs[i].value);

        if (!isNaN(x) && !isNaN(y)) {
            points.push({ x, y });
        }
    }

    // Obtener valor a interpolar
    const x = parseFloat(document.getElementById('lagrange-x').value);

    // Validar
    if (points.length < 2) {
        alert("Debe ingresar al menos 2 puntos para interpolar.");
        return;
    }

    if (isNaN(x)) {
        alert("Ingrese un valor válido para interpolar.");
        return;
    }

    // Calcular interpolación
    const result = lagrangeInterpolation(points, x);

    // Mostrar resultado
    document.getElementById('lagrange-result-value').textContent = result.toFixed(4);

    // Generar interpretación
    const example = document.getElementById('example-select').value;
    let interpretation = "";

    if (example === 'temperature') {
        interpretation = `La temperatura estimada a las ${x} horas es de ${result.toFixed(2)}°C.`;
    } else if (example === 'sales') {
        interpretation = `Las ventas estimadas para el día ${x} del mes son de ${result.toFixed(2)} unidades.`;
    } else if (example === 'growth') {
        interpretation = `La altura estimada del cultivo en el día ${x} es de ${result.toFixed(2)} cm.`;
    } else {
        interpretation = `El valor interpolado para x = ${x} es y = ${result.toFixed(4)}.`;
    }

    document.getElementById('lagrange-interpretation').textContent = interpretation;

    // Mostrar detalles
    let details = "Puntos usados para la interpolación:\n";
    points.forEach((p, i) => {
        details += `  P${i + 1}: (${p.x}, ${p.y})\n`;
    });

    details += `\nValor interpolado en x = ${x}:\n`;
    details += `  y = ${result.toFixed(6)}\n`;

    document.getElementById('lagrange-details').textContent = details;

    // Mostrar sección de resultados
    document.getElementById('lagrange-result').style.display = 'block';

    // Actualizar gráfico
    updateLagrangeChart(points, x, result);
});

// Actualizar gráfico de interpolación
function updateLagrangeChart(points = null, xInterpolate = null, yInterpolate = null) {
    if (!points) {
        const xInputs = document.querySelectorAll('.point-x');
        const yInputs = document.querySelectorAll('.point-y');
        points = [];
        for (let i = 0; i < xInputs.length; i++) {
            const x = parseFloat(xInputs[i].value);
            const y = parseFloat(yInputs[i].value);
            if (!isNaN(x) && !isNaN(y)) points.push({ x, y });
        }
    }

    if (points.length === 0) return;

    // Ordenar puntos por x
    points.sort((a, b) => a.x - b.x);

    const minX = Math.min(...points.map(p => p.x)) - 2;
    const maxX = Math.max(...points.map(p => p.x)) + 2;

    const step = (maxX - minX) / 100;
    const curvePoints = [];

    for (let x = minX; x <= maxX; x += step) {
        curvePoints.push({
            x: x,
            y: lagrangeInterpolation(points, x)
        });
    }

    const chartData = {
        datasets: [
            {
                type: 'line',
                label: 'Polinomio de Lagrange',
                data: curvePoints.map(p => ({ x: p.x, y: p.y })),
                borderColor: '#38bdf8', // Primary Blue
                backgroundColor: 'rgba(56, 189, 248, 0.1)',
                borderWidth: 3,
                fill: false,
                tension: 0.4,
                pointRadius: 0
            },
            {
                type: 'scatter',
                label: 'Puntos conocidos',
                data: points.map(p => ({ x: p.x, y: p.y })),
                backgroundColor: '#f472b6', // Pink Accent
                borderColor: '#e879f9',
                borderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }
        ]
    };

    if (xInterpolate !== null && yInterpolate !== null) {
        chartData.datasets.push({
            type: 'scatter',
            label: 'Punto interpolado',
            data: [{ x: xInterpolate, y: yInterpolate }],
            backgroundColor: '#4ade80', // Success Green
            borderColor: '#22c55e',
            borderWidth: 2,
            pointRadius: 8,
            pointStyle: 'rectRot'
        });
    }

    const ctx = document.getElementById('lagrange-chart').getContext('2d');
    if (window.lagrangeChart) {
        window.lagrangeChart.data = chartData;
        window.lagrangeChart.options.scales.x.min = minX;
        window.lagrangeChart.options.scales.x.max = maxX;
        window.lagrangeChart.update();
    } else {
        window.lagrangeChart = new Chart(ctx, {
            type: 'scatter',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: { display: true, text: 'x' },
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    }
                },
                plugins: {
                    legend: { labels: { color: '#f1f5f9' } },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#f1f5f9',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                    }
                }
            }
        });
    }
}

// --- UTILIDADES MATEMÁTICAS ---
function evaluateFunction(funcStr, x) {
    try {
        funcStr = funcStr.toLowerCase()
            .replace(/sin\(/g, 'Math.sin(')
            .replace(/cos\(/g, 'Math.cos(')
            .replace(/tan\(/g, 'Math.tan(')
            .replace(/exp\(/g, 'Math.exp(')
            .replace(/log\(/g, 'Math.log(')
            .replace(/sqrt\(/g, 'Math.sqrt(')
            .replace(/\^/g, '**');

        return new Function('x', `return ${funcStr}`)(x);
    } catch (e) {
        return NaN;
    }
}

// --- MÉTODO DE BISECCIÓN ---

document.getElementById('calculate-biseccion').addEventListener('click', () => {
    const funcStr = document.getElementById('function').value;
    const a = parseFloat(document.getElementById('interval-a').value);
    const b = parseFloat(document.getElementById('interval-b').value);
    const tol = parseFloat(document.getElementById('tolerance').value);

    if (isNaN(a) || isNaN(b) || isNaN(tol)) {
        alert("Ingrese valores numéricos válidos.");
        return;
    }

    // Algoritmo de Bisección
    let fa = evaluateFunction(funcStr, a);
    let fb = evaluateFunction(funcStr, b);

    if (fa * fb >= 0) {
        document.getElementById('biseccion-result-value').textContent = "Error";
        document.getElementById('biseccion-interpretation').textContent = "El intervalo no garantiza una raíz (f(a) y f(b) deben tener signos opuestos).";
        document.getElementById('biseccion-result').style.display = 'block';
        return;
    }

    let c = a, fc;
    let iter = 0;
    let details = "Iteración | a | b | c | f(c) | Error\n";
    details += "-".repeat(50) + "\n";

    const maxIter = 100;
    let error = Math.abs(b - a);

    while (error > tol && iter < maxIter) {
        c = (a + b) / 2;
        fc = evaluateFunction(funcStr, c);

        details += `${iter + 1} | ${a.toFixed(5)} | ${b.toFixed(5)} | ${c.toFixed(5)} | ${fc.toFixed(5)} | ${error.toFixed(5)}\n`;

        if (fc === 0) break;

        if (fa * fc < 0) {
            b = c;
            fb = fc;
        } else {
            a = c;
            fa = fc;
        }

        error = Math.abs(b - a);
        iter++;
    }

    document.getElementById('biseccion-result-value').textContent = c.toFixed(6);
    document.getElementById('biseccion-interpretation').textContent = `Raíz aproximada encontrada en ${iter} iteraciones con error < ${tol}`;
    document.getElementById('biseccion-details').textContent = details;
    document.getElementById('biseccion-result').style.display = 'block';

    updateBiseccionChart(funcStr, parseFloat(document.getElementById('interval-a').value), parseFloat(document.getElementById('interval-b').value), c);
});

function updateBiseccionChart(funcStr, aOriginal, bOriginal, root) {
    const range = bOriginal - aOriginal;
    const minX = aOriginal - range * 0.5;
    const maxX = bOriginal + range * 0.5;

    const step = (maxX - minX) / 100;
    const points = [];

    for (let x = minX; x <= maxX; x += step) {
        points.push({ x: x, y: evaluateFunction(funcStr, x) });
    }

    const chartData = {
        datasets: [
            {
                type: 'line',
                label: 'f(x)',
                data: points,
                borderColor: '#38bdf8',
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.3
            },
            {
                type: 'scatter',
                label: 'Raíz',
                data: [{ x: root, y: 0 }],
                backgroundColor: '#4ade80',
                pointRadius: 8,
                pointStyle: 'circle'
            },
            {
                type: 'line',
                label: 'Eje X',
                data: [{ x: minX, y: 0 }, { x: maxX, y: 0 }],
                borderColor: 'rgba(255, 255, 255, 0.3)',
                borderWidth: 1,
                pointRadius: 0,
                borderDash: [5, 5]
            }
        ]
    };

    const ctx = document.getElementById('biseccion-chart').getContext('2d');
    if (window.biseccionChart) {
        window.biseccionChart.data = chartData;
        window.biseccionChart.update();
    } else {
        window.biseccionChart = new Chart(ctx, {
            type: 'scatter',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        type: 'linear',
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    }
                }
            }
        });
    }
}

// --- REGLA DE SIMPSON ---

document.getElementById('calculate-simpson').addEventListener('click', () => {
    const funcStr = document.getElementById('integral-function').value;
    const a = parseFloat(document.getElementById('integral-a').value);
    const b = parseFloat(document.getElementById('integral-b').value);
    let n = parseInt(document.getElementById('simpson-n').value);

    if (n % 2 !== 0) {
        n++;
        document.getElementById('simpson-n').value = n;
        alert("n ajustado a " + n + " (debe ser par)");
    }

    const h = (b - a) / n;
    let sum = evaluateFunction(funcStr, a) + evaluateFunction(funcStr, b);
    let details = `h = ${h.toFixed(4)}\nSum = f(${a}) + f(${b}) = ${sum.toFixed(4)}\n\n`;

    for (let i = 1; i < n; i++) {
        const x = a + i * h;
        const fx = evaluateFunction(funcStr, x);
        const coeff = (i % 2 === 0) ? 2 : 4;
        sum += coeff * fx;
        details += `x_${i}=${x.toFixed(2)}, f=${fx.toFixed(4)}, c=${coeff} => += ${coeff * fx.toFixed(4)}\n`;
    }

    const integral = (h / 3) * sum;

    document.getElementById('simpson-result-value').textContent = integral.toFixed(6);
    document.getElementById('simpson-interpretation').textContent = `Área bajo la curva aproximada: ${integral.toFixed(6)}`;
    document.getElementById('simpson-details').textContent = details;
    document.getElementById('simpson-result').style.display = 'block';

    updateSimpsonChart(funcStr, a, b, n);
});

function updateSimpsonChart(funcStr, a, b, n) {
    // Rango visual ampliado
    const margin = (b - a) * 0.2;
    const minX = a - margin;
    const maxX = b + margin;

    // Función original (suave)
    const step = (maxX - minX) / 100;
    const funcPoints = [];
    for (let x = minX; x <= maxX; x += step) {
        funcPoints.push({ x: x, y: evaluateFunction(funcStr, x) });
    }

    // Área sombreada (aproximación)
    // Para Simpson visualmente, mostramos el área bajo la curva real entre a y b
    const areaPoints = [];
    const areaStep = (b - a) / 50;
    for (let x = a; x <= b; x += areaStep) {
        areaPoints.push({ x: x, y: evaluateFunction(funcStr, x) });
    }
    // Cerrar el polígono del área
    areaPoints.push({ x: b, y: 0 });
    areaPoints.push({ x: a, y: 0 });

    const chartData = {
        datasets: [
            {
                type: 'line',
                label: 'f(x)',
                data: funcPoints,
                borderColor: '#818cf8',
                borderWidth: 2,
                fill: false,
                tension: 0.3,
                pointRadius: 0
            },
            {
                type: 'line',
                label: 'Área Integrada',
                data: areaPoints,
                backgroundColor: 'rgba(74, 222, 128, 0.3)', // Green transparent
                borderColor: 'transparent',
                fill: true,
                pointRadius: 0
            }
        ]
    };

    const ctx = document.getElementById('simpson-chart').getContext('2d');
    if (window.simpsonChart) {
        window.simpsonChart.data = chartData;
        window.simpsonChart.update();
    } else {
        window.simpsonChart = new Chart(ctx, {
            type: 'scatter',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        type: 'linear',
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    }
                }
            }
        });
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initializeLagrangePoints();
});