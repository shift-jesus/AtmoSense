document.addEventListener('DOMContentLoaded', () => {
    console.log("AtmoSense iniciado correctamente");

    // ----- Función para formatear números sin notación científica -----
    function formatNumber(num, decimals) {
        if (Math.abs(num) < 1e-6 && num !== 0) {
            return (0).toFixed(decimals);
        }
        return num.toLocaleString(undefined, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
            useGrouping: false
        });
    }

    // ----- Elementos del DOM -----
    const getElement = (id) => {
        const el = document.getElementById(id);
        if (!el) console.warn(`Elemento no encontrado: ${id}`);
        return el;
    };

    const paramX = getElement('param-x');
    const paramY = getElement('param-y');
    const paramZ = getElement('param-z');
    const numX = getElement('num-x');
    const numY = getElement('num-y');
    const numZ = getElement('num-z');
    const concentrationVal = getElement('concentration-val');
    const gradientVector = getElement('gradient-vector');
    const gradientMagnitude = getElement('gradient-magnitude');
    const interpretationVal = getElement('interpretation-val');
    const runBtn = getElement('run-simulation-btn');
    const toggleHistoryBtn = getElement('toggle-history-btn');
    const historyContainer = document.querySelector('.history-table-container');
    const historyBody = document.querySelector('#history-table tbody');
    const plotDiv = getElement('plot-2d');

    // Parámetros fijos
    const FIXED_A = 100;
    const FIXED_K = 0.1;
    const FIXED_M = 0.1;

    if (!paramX || !paramY || !paramZ || !numX || !numY || !numZ) {
        console.error("Faltan controles de entrada. Verifica el HTML.");
        return;
    }

    // Sincronización entre sliders y number inputs
    function syncSliderAndNumber(slider, number) {
        slider.addEventListener('input', () => { number.value = slider.value; actualizarGrafico2D(); });
        number.addEventListener('input', () => { slider.value = number.value; actualizarGrafico2D(); });
    }
    syncSliderAndNumber(paramX, numX);
    syncSliderAndNumber(paramY, numY);
    syncSliderAndNumber(paramZ, numZ);

    // Actualizar gráfico 2D (heatmap)
    function actualizarGrafico2D(simResult = null) {
        if (!plotDiv) return;
        const z = parseFloat(numZ.value);
        const steps = 80;
        const range = 10;
        const x_vals = [];
        const y_vals = [];
        for (let i = 0; i <= steps; i++) x_vals.push(-range + (2 * range * i / steps));
        for (let j = 0; j <= steps; j++) y_vals.push(-range + (2 * range * j / steps));
        const z_vals = [];
        for (let i = 0; i <= steps; i++) {
            const row = [];
            for (let j = 0; j <= steps; j++) {
                const x = x_vals[i];
                const y = y_vals[j];
                const C = FIXED_A * Math.exp(-FIXED_K * (x*x + y*y)) * Math.exp(-FIXED_M * z * z);
                row.push(C);
            }
            z_vals.push(row);
        }

        const colorscale = [
            [0, '#0000ff'], [0.33, '#00ff00'], [0.66, '#ffff00'], [1, '#ff0000']
        ];
        const heatmapData = {
            z: z_vals, x: x_vals, y: y_vals, type: 'heatmap', colorscale: colorscale,
            showscale: true, opacity: 0.5,
            name: 'Concentración (µg/m³)',
            hovertemplate: 'x: %{x}<br>y: %{y}<br>C: %{z:.2f} µg/m³<extra></extra>'
        };
        const plotData = [heatmapData];
        if (simResult) {
            plotData.push({
                x: [simResult.x], y: [simResult.y],
                mode: 'markers', type: 'scatter',
                marker: { color: 'white', size: 12, symbol: 'x', line: { width: 2, color: 'black' } },
                name: 'Punto simulado'
            });
        }
        const layout = {
            title: `Concentración a altura z = ${z} m (µg/m³)`,
            xaxis: { title: 'Coordenada X (km)', range: [-10, 10], showgrid: false, zeroline: false },
            yaxis: { title: 'Coordenada Y (km)', range: [-10, 10], showgrid: false, zeroline: false },
            images: [{
                source: '/images/mamonal_map.png',
                xref: 'x', yref: 'y', x: -10, y: 10, sizex: 20, sizey: 20,
                sizing: 'contain', opacity: 1.0, layer: 'below'
            }],
            width: 800, height: 700, margin: { l: 50, r: 50, b: 50, t: 60 },
            paper_bgcolor: 'transparent', plot_bgcolor: 'transparent', font: { color: '#e2e8f0' }
        };
        Plotly.newPlot('plot-2d', plotData, layout, { responsive: true });
    }

    // Llamar a la API de simulación
    async function ejecutarSimulacion() {
        if (!runBtn) return;
        const params = {
            x: parseFloat(numX.value), y: parseFloat(numY.value), z: parseFloat(numZ.value),
            A: FIXED_A, k: FIXED_K, m: FIXED_M
        };
        try {
            const response = await fetch('/api/simulate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(params)
            });
            if (!response.ok) throw new Error('Error en el servidor');
            const result = await response.json();

            // Concentración con unidad
            if (concentrationVal) concentrationVal.textContent = formatNumber(result.concentration, 2) + " µg/m³";

            // Vector gradiente (∂C/∂x, ∂C/∂y, ∂C/∂z)
            if (gradientVector) {
                const dCdx = result.dCdx;
                const dCdy = result.dCdy;
                const dCdz = result.dCdz;
                gradientVector.textContent = `∇C = (${formatNumber(dCdx, 2)}, ${formatNumber(dCdy, 2)}, ${formatNumber(dCdz, 2)})`;
            }
            // Magnitud del gradiente
            if (gradientMagnitude) {
                gradientMagnitude.textContent = `|∇C| = ${formatNumber(result.gradientMag, 4)}`;
            }

            if (interpretationVal) interpretationVal.textContent = result.interpretation;
            actualizarGrafico2D(result);
            obtenerHistorial();
        } catch (error) {
            console.error('Error:', error);
            if (interpretationVal) interpretationVal.textContent = 'Error al conectar con el servidor.';
        }
    }

    async function obtenerHistorial() {
        try {
            const response = await fetch('/api/history');
            if (!response.ok) throw new Error('Error al obtener historial');
            const history = await response.json();
            if (historyBody) {
                historyBody.innerHTML = '';
                history.forEach(item => {
                    const row = historyBody.insertRow();
                    row.insertCell(0).textContent = new Date(item.timestamp).toLocaleString();
                    row.insertCell(1).textContent = `(${item.x}, ${item.y}, ${item.z})`;
                    row.insertCell(2).textContent = formatNumber(item.concentration, 2) + " µg/m³";
                    const btn = document.createElement('button');
                    btn.textContent = 'Ver';
                    btn.className = 'view-history-btn';
                    btn.onclick = () => {
                        numX.value = item.x; numY.value = item.y; numZ.value = item.z;
                        paramX.value = item.x; paramY.value = item.y; paramZ.value = item.z;
                        ejecutarSimulacion();
                    };
                    row.insertCell(3).appendChild(btn);
                });
            }
        } catch (error) {
            console.error('Error historial:', error);
        }
    }

    // Eventos
    if (runBtn) runBtn.addEventListener('click', ejecutarSimulacion);
    if (toggleHistoryBtn && historyContainer) {
        toggleHistoryBtn.addEventListener('click', () => historyContainer.classList.toggle('visible'));
    }

    // Inicializar
    ejecutarSimulacion();
    obtenerHistorial();

    // Fondo de partículas
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        let particles = [];
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 1 - 0.5;
                this.speedY = Math.random() * 1 - 0.5;
                this.color = 'rgba(45, 212, 191, 0.5)';
            }
            update() { this.x += this.speedX; this.y += this.speedY; if (this.size > 0.2) this.size -= 0.01; }
            draw() { ctx.fillStyle = this.color; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); }
        }
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (particles.length < 100) for (let i = 0; i < 5; i++) particles.push(new Particle());
            for (let i = 0; i < particles.length; i++) { particles[i].update(); particles[i].draw(); if (particles[i].size <= 0.2) particles.splice(i--, 1); }
            requestAnimationFrame(animate);
        }
        animate();
        window.addEventListener('resize', () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; });
    }
});