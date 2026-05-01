var CONFIG = {
    ancho: 600, alto: 600,
    velGiro: 0.1,
    velDisparo: 8,
    velMovimiento: 3,
    colores: { fondo: 'black', borde: 'black', disparo: '#b7cf87', nave: 'white' }
}
var juego = {
    nave: { x: 300, y: 300, angulo: 0 },
    disparos: [],
    asteroides: [],
    totalDisparos: 0,
    teclas: { izquierda: false, derecha: false, arriba: false, abajo: false },
    activo:true
}
var canvas = document.getElementById('gameCanvas');
var ctx = canvas.getContext('2d');

function actualizarContadorDisparos() {
    document.getElementById('shots').textContent = juego.totalDisparos;
}
function realizarDisparo(){
    if(!juego.activo)return;
    juego.disparos.push({ x: juego.nave.x, y: juego.nave.y, angulo: juego.nave.angulo });
    juego.totalDisparos++;
    actualizarContadorDisparos();
}
function moverDisparos(){
    if (!juego.activo) return;
    for (var i = juego.disparos.length - 1; i >= 0; i--) {
        var d = juego.disparos[i];
        d.x += Math.cos(d.angulo) * CONFIG.velDisparo;
        d.y += Math.sin(d.angulo) * CONFIG.velDisparo;
        if (d.x < -50 || d.x > canvas.width + 50 || d.y < -50 || d.y > canvas.height + 50) {
            juego.disparos.splice(i, 1);
        }
    }
}
function moverNave(){
    if (!juego.activo) return;
    if (juego.teclas.izquierda) juego.nave.angulo -= CONFIG.velGiro;
    if (juego.teclas.derecha) juego.nave.angulo += CONFIG.velGiro;
    
    if (juego.teclas.arriba){
        juego.nave.x += Math.cos(juego.nave.angulo) * CONFIG.velMovimiento;
        juego.nave.y += Math.sin(juego.nave.angulo) * CONFIG.velMovimiento;
    }
    if (juego.teclas.abajo){
        juego.nave.x -= Math.cos(juego.nave.angulo) * CONFIG.velMovimiento;
        juego.nave.y -= Math.sin(juego.nave.angulo) * CONFIG.velMovimiento;
    }
    
    if (juego.nave.x < 0) juego.nave.x = canvas.width;
    if (juego.nave.x > canvas.width) juego.nave.x = 0;
    if (juego.nave.y < 0) juego.nave.y = canvas.height;
    if (juego.nave.y > canvas.height) juego.nave.y = 0;
}
function crearVertices(tam){
    var v = [];
    var n = 6 + Math.floor(Math.random() * 5);
    for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2;
        var r = tam * (0.7 + Math.random() * 0.6);
        v.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return v;
}
function generarAsteroide(){
    var tam = 15 + Math.random() * 25;
    juego.asteroides.push({
        x: Math.random() * canvas.width,
        y: -tam - Math.random() * 20,
        vertices: crearVertices(tam),
        tamanio: tam,
        velocidad: 0.3 + Math.random()
    });
}
function moverAsteroides(){
    if (!juego.activo) return;
    for (var i = 0; i < juego.asteroides.length; i++) {
        juego.asteroides[i].y += juego.asteroides[i].velocidad;
        if (juego.asteroides[i].y > canvas.height + 100) {
            juego.asteroides.splice(i, 1);
            i--;
        }
    }
}
function disparoImpacto(){
    if (!juego.activo) return;
    for (var i = 0; i < juego.disparos.length; i++){
        for (var j = 0; j < juego.asteroides.length; j++) {//DESDE ACA UTILIZE IA ->para calcular la distancia euclidiana entre el disparo y el centro del asteroide----------------------------------------------------------------------------------------------------------------------
            if (Math.hypot(juego.disparos[i].x - juego.asteroides[j].x, juego.disparos[i].y - juego.asteroides[j].y) < juego.asteroides[j].tamanio) {
                juego.disparos.splice(i, 1);
                var a = juego.asteroides[j];
                juego.asteroides.splice(j, 1);
                if (a.tamanio > 20) {
                    for (var k = 0; k < 3; k++){//ACA utilize IA ->para romper los asteorides en trozos
                        var t = a.tamanio / 2;// y generar vertices para los nuevos asteroides que son los trozos,tenia problema con la logica
                        var v = [];
                        for (var n = 0; n < 6 + Math.random() * 5; n++) {
                            var ang = (n / (6 + Math.random() * 5)) * Math.PI * 2;
                            v.push({ x: Math.cos(ang) * t * (0.7 + Math.random() * 0.6), y: Math.sin(ang) * t * (0.7 + Math.random() * 0.6) });
                        }
                        juego.asteroides.push({ x: a.x + (Math.random() - 0.5) * 30, y: a.y + (Math.random() - 0.5) * 30, vertices: v, tamanio: t, velocidad: a.velocidad + (Math.random() - 0.5) * 2, velocidadX: (Math.random() - 0.5) * 3, velocidadY: (Math.random() - 0.5) * 3 });
                    }//HASTA ACA <------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
                }
                return;
            }
        }
    }
}

function dibujarAsteroide(a){
    ctx.beginPath();
    ctx.moveTo(a.x + a.vertices[0].x, a.y + a.vertices[0].y);
    for (var i = 1; i < a.vertices.length; i++){
        ctx.lineTo(a.x + a.vertices[i].x, a.y + a.vertices[i].y);
    }
    ctx.closePath();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();
}
function colisionNave(){//colisiones o se parten
    for (var i = 0; i < juego.asteroides.length; i++) {
        var a = juego.asteroides[i];
        var dx = juego.nave.x - a.x;
        var dy = juego.nave.y - a.y;
        if (Math.sqrt(dx * dx + dy * dy) < a.tamanio + 10) {
            juego.activo = false;
        }
    }
}
function dibujarAsteroides(){
    for (var i = 0; i < juego.asteroides.length; i++){
        dibujarAsteroide(juego.asteroides[i]);
    }
}
function dibujarNave(){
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
function dibujarFondoyBorde(){
    ctx.fillStyle = CONFIG.colores.fondo;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = CONFIG.colores.borde;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
}
function dibujarDisparos(){
    for (var i = 0; i < juego.disparos.length; i++){
        var d = juego.disparos[i];
        ctx.beginPath();
        ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = CONFIG.colores.disparo;
        ctx.fill();
    }
}
function dibujarTodo(){
    dibujarFondoyBorde();
    dibujarAsteroides();
    dibujarDisparos();
    dibujarNave();

    if (!juego.activo){//finnnn
    ctx.font = "60px monospace";
    ctx.fillStyle = "rgb(242, 242, 53)";
    ctx.textAlign = "center";
    ctx.fillText("THE END", canvas.width/2, canvas.height/2);
}
}
window.addEventListener('keydown', function(e){
    if (e.key === 'ArrowLeft') juego.teclas.izquierda = true;
    if (e.key === 'ArrowRight') juego.teclas.derecha = true;
    if (e.key === 'ArrowUp') juego.teclas.arriba = true;
    if (e.key === 'ArrowDown') juego.teclas.abajo = true;
    if (e.code === 'Space') realizarDisparo();
    e.preventDefault();
});
window.addEventListener('keyup', function(e){
    if (e.key === 'ArrowLeft') juego.teclas.izquierda = false;
    if (e.key === 'ArrowRight') juego.teclas.derecha = false;
    if (e.key === 'ArrowUp') juego.teclas.arriba = false;
    if (e.key === 'ArrowDown') juego.teclas.abajo = false;
    e.preventDefault();
});
setInterval(function(){
    if (juego.asteroides.length < 8){  
        generarAsteroide();
    }
}, 2000);  //MÁS LENTO 
function bucleJuego(){
    moverNave();
    moverDisparos();
    disparoImpacto();
    moverAsteroides();
    colisionNave();
    dibujarTodo();
    requestAnimationFrame(bucleJuego);
}
function iniciarJuego(){
    juego.nave.x = canvas.width / 2;
    juego.nave.y = canvas.height / 2;
    juego.nave.angulo = -Math.PI / 2;
    
    for (var i = 0; i < 3; i++){  // 3 en lugar de 4
        generarAsteroide();
    }
    requestAnimationFrame(bucleJuego);
    console.log('Juego Iniciado - Asteroides más lentos');
}
window.addEventListener('load', iniciarJuego);
