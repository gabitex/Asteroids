
const gameState ={
    ship: {
        x: 400,
        y: 400,
        angle: 0,
        active: true
    },
    shots: [],
    shotsCount: 0,
    lastTimestamp: null
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false
};

function handleKeyDown(event){
    if (keys.hasOwnProperty(event.key)){
        keys[event.key] = true;
        event.preventDefault();
        
        if (event.key === 'ArrowUp'){
            shootCallback();
        }
    }
}

function handleKeyUp(event){
    if (keys.hasOwnProperty(event.key)){
        keys[event.key] = false;
        event.preventDefault();
    }
}

function shootCallback(){
    const shot = {
        x: gameState.ship.x,
        y: gameState.ship.y,
        angle: gameState.ship.angle,
        distance: 0,
        active: true
    };
    
    gameState.shots.push(shot);
    gameState.shotsCount++;
    
    // Actualizar solo el contador de disparos
    document.getElementById('shots').textContent = gameState.shotsCount;
    
    // Macrotask
    setTimeout(() => {
        console.log(`🔫 Disparo #${gameState.shotsCount} registrado (macrotask)`);
    }, 0);
    
    // Microtask
    Promise.resolve().then(() => {
        console.log(`✅ Microtask: disparo #${gameState.shotsCount} procesado`);
    });
}

function updatePhysicsCallback(){
    const ROTATION_SPEED = 0.1;
    
    if (keys.ArrowLeft){
        gameState.ship.angle -= ROTATION_SPEED;
    }
    if (keys.ArrowRight){
        gameState.ship.angle += ROTATION_SPEED;
    }
    
    const SHOT_SPEED = 8;
    for (let i = 0; i < gameState.shots.length; i++){
        const shot = gameState.shots[i];
        
        shot.x += Math.cos(shot.angle) * SHOT_SPEED;
        shot.y += Math.sin(shot.angle) * SHOT_SPEED;
        shot.distance++;
        
        if (shot.x < -50 || shot.x > canvas.width + 50 ||
            shot.y < -50 || shot.y > canvas.height + 50) {
            gameState.shots.splice(i, 1);
            i--;
        }
    }
    
}


function draw(){
   
    ctx.fillStyle = '#0a192f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#1e3a5f';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    
    for (const shot of gameState.shots){
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.fillStyle = '#ffaa44';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    ctx.save();
    ctx.translate(gameState.ship.x, gameState.ship.y);
    ctx.rotate(gameState.ship.angle);
    
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-15, -12);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-15, 12);
    ctx.closePath();
    
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    
    ctx.strokeStyle = '#cccccc';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-12, 4);
    ctx.fillStyle = '#888888';
    ctx.fill();
    
    ctx.restore();
}

function gameLoop(timestamp){
    updatePhysicsCallback();
    draw();
    gameState.lastTimestamp = timestamp;
    requestAnimationFrame(gameLoop);
}

function prepareForPouchDB(){
    const stateToSave = {
        _id: 'game_state_' + Date.now(),
        ship: {
            x: gameState.ship.x,
            y: gameState.ship.y,
            angle: gameState.ship.angle
        },
        shotsCount: gameState.shotsCount,
        timestamp: new Date().toISOString()
    };
    
    console.log('Estado preparado para PouchDB:', stateToSave);
    return stateToSave;
}


function init(){
    console.log('Inicializando juego...');
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    gameState.ship.x = canvas.width / 2;
    gameState.ship.y = canvas.height / 2;
    gameState.ship.angle = 0;
    
    document.getElementById('shots').textContent = '0';
    
    requestAnimationFrame(gameLoop);
    
    setTimeout(() =>{
        console.log('Juego inicializado');
        prepareForPouchDB();
    }, 100);
    
    Promise.resolve().then(() =>{
        console.log('✨ Sistema de eventos listo');
    });
}
window.addEventListener('load', init);