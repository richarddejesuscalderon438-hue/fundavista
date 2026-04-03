document.addEventListener('DOMContentLoaded', () => {
    const estudiantes = DB.get('estudiantes') || [];
    const pagos = DB.get('pagos') || [];
    const inscripciones = DB.get('inscripciones') || [];

    const fechaHoy = new Date();
    const mesHoy = fechaHoy.getMonth();
    const anioHoy = fechaHoy.getFullYear();

    // 1. Llenar Tarjetas Superiores
    document.getElementById('total-est').innerText = estudiantes.length;
    document.getElementById('total-inscripciones').innerText = inscripciones.length;
    
    const ingresosMes = pagos.reduce((total, p) => {
        const f = new Date(p.fecha);
        return (f.getMonth() === mesHoy && f.getFullYear() === anioHoy) ? total + p.monto : total;
    }, 0);
    document.getElementById('total-ingresos').innerText = `$${ingresosMes.toLocaleString()}`;

    const morososCant = estudiantes.filter(est => {
        const tienePago = pagos.some(p => {
            const f = new Date(p.fecha);
            return p.estudianteId.toString() === est.id.toString() && f.getMonth() === mesHoy && f.getFullYear() === anioHoy;
        });
        return !tienePago;
    }).length;
    document.getElementById('total-morosos').innerText = morososCant;

    document.getElementById('fecha-actual').innerText = fechaHoy.toLocaleDateString();

    // 2. CREACIÓN DEL GRÁFICO (Chart.js)
    const ctx = document.getElementById('graficaIngresos').getContext('2d');
    
    // Agrupar ingresos por los últimos 5 meses
    const nombresMeses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const labels = [];
    const datosIngresos = [];

    for (let i = 4; i >= 0; i--) {
        const m = new Date(fechaHoy.getFullYear(), fechaHoy.getMonth() - i, 1);
        labels.push(nombresMeses[m.getMonth()]);
        
        const sumaMes = pagos.reduce((total, p) => {
            const fp = new Date(p.fecha);
            return (fp.getMonth() === m.getMonth() && fp.getFullYear() === m.getFullYear()) ? total + p.monto : total;
        }, 0);
        datosIngresos.push(sumaMes);
    }

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ingresos Mensuales ($)',
                data: datosIngresos,
                borderColor: '#0ea5e9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                x: { grid: { display: false } }
            }
        }
    });
});