var CONFIG = {
    ancho: 600, alto: 600,
    velGiro: 0.1,
    velDisparo: 8,
    colores: { fondo: 'black', borde: 'black', disparo: '#b7cf87', nave: 'white' }
}

var juego = {
    nave: { x: 300, y: 300, angulo: 0 },
    disparos: [],
    totalDisparos: 0,
    teclas: { izquierda: false, derecha: false }
}

var canvas = document.getElementById('gameCanvas');
var ctx = canvas.getContext('2d');

function actualizarContadorDisparos() {
    document.getElementById('shots').textContent = juego.totalDisparos;
}

function realizarDisparo() {
    juego.disparos.push({ x: juego.nave.x, y: juego.nave.y, angulo: juego.nave.angulo });
    juego.totalDisparos++;
    actualizarContadorDisparos();
}

function moverDisparos() {
    for (var i = juego.disparos.length - 1; i >= 0; i--) {
        var d = juego.disparos[i];
        d.x += Math.cos(d.angulo) * CONFIG.velDisparo;
        d.y += Math.sin(d.angulo) * CONFIG.velDisparo;
        if (d.x < -50 || d.x > canvas.width + 50 || d.y < -50 || d.y > canvas.height + 50) {
            juego.disparos.splice(i, 1);
        }
    }
}

function actualizarRotacionNave() {
    if (juego.teclas.izquierda) juego.nave.angulo -= CONFIG.velGiro;
    if (juego.teclas.derecha) juego.nave.angulo += CONFIG.velGiro;
}

function dibujarNave() {
    ctx.save();
    ctx.translate(juego.nave.x, juego.nave.y);
    ctx.rotate(juego.nave.angulo);
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-15, -12);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-15, 12);
    ctx.closePath();
    ctx.fillStyle = CONFIG.colores.nave;
    ctx.fill();
    ctx.restore();
}

function dibujarFondoyBorde() {
    ctx.fillStyle = CONFIG.colores.fondo;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = CONFIG.colores.borde;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
}

function dibujarDisparos() {
    for (var i = 0; i < juego.disparos.length; i++) {
        var d = juego.disparos[i];
        ctx.beginPath();
        ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = CONFIG.colores.disparo;
        ctx.fill();
    }
}

function dibujarTodo() {
    dibujarFondoyBorde();
    dibujarDisparos();
    dibujarNave();
}

window.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') juego.teclas.izquierda = true;
    if (e.key === 'ArrowRight') juego.teclas.derecha = true;
    if (e.key === 'ArrowUp') realizarDisparo();
    e.preventDefault();
});

window.addEventListener('keyup', function(e) {
    if (e.key === 'ArrowLeft') juego.teclas.izquierda = false;
    if (e.key === 'ArrowRight') juego.teclas.derecha = false;
    e.preventDefault();
});

function bucleJuego() {
    actualizarRotacionNave();
    moverDisparos();
    dibujarTodo();
    requestAnimationFrame(bucleJuego);
}

function iniciarJuego() {
    juego.nave.x = canvas.width / 2;
    juego.nave.y = canvas.height / 2;
    requestAnimationFrame(bucleJuego);
    console.log('Juego Iniciado');
}

window.addEventListener('load', iniciarJuego);