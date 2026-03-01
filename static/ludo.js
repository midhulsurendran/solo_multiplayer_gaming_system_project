const board = document.getElementById('board');
const msg = document.getElementById('msg');
const turnText = document.getElementById('turn-text');
const diceVisual = document.getElementById('dice-visual');
const rollBtn = document.getElementById('roll-btn');

// Path Logic
const globalPath = ["7-2","7-3","7-4","7-5","7-6","6-7","5-7","4-7","3-7","2-7","1-7","1-8","1-9","2-9","3-9","4-9","5-9","6-9","7-10","7-11","7-12","7-13","7-14","7-15","8-15","9-15","9-14","9-13","9-12","9-11","9-10","10-9","11-9","12-9","13-9","14-9","15-9","15-8","15-7","14-7","13-7","12-7","11-7","10-7","9-6","9-5","9-4","9-3","9-2","9-1","8-1","7-1"];
const startOffsets = { red: 0, green: 13, yellow: 26, blue: 39 };
const safeZones = [0, 8, 13, 21, 26, 34, 39, 47];

let players = ['red', 'green', 'yellow', 'blue'], turnIdx = 0, dice = 0, hasRolled = false, isMoving = false, tokens = {};

function resetGame() {
    // Reset Board
    const bases = document.querySelectorAll('.base'); const home = document.querySelector('.home-center');
    board.innerHTML = ''; bases.forEach(b => board.appendChild(b)); board.appendChild(home);
    document.getElementById('winModal').style.display = 'none';

    const num = parseInt(document.getElementById('num-players').value);
    players = num === 2 ? ['red', 'yellow'] : ['red', 'green', 'yellow', 'blue'];
    tokens = {}; players.forEach(p => tokens[p] = [-1, -1, -1, -1]);
    turnIdx = 0; createBoard(); updateUI(); renderTokens();
}

function createBoard() {
    globalPath.forEach((c, i) => createCell(c.split('-')[0], c.split('-')[1], i));
    for(let i=1; i<=5; i++) createCell(8, 1+i, null, 'bg-red');
    for(let i=1; i<=5; i++) createCell(1+i, 8, null, 'bg-green');
    for(let i=1; i<=5; i++) createCell(8, 15-i, null, 'bg-yellow');
    for(let i=1; i<=5; i++) createCell(15-i, 8, null, 'bg-blue');
}

function createCell(r, c, idx, ex='') {
    const d = document.createElement('div'); d.className = `cell ${ex}`;
    d.style.gridRow = r; d.style.gridColumn = c;
    if(idx!==null && safeZones.includes(idx)) d.classList.add('safe');
    board.appendChild(d);
}

function rollDice() {
    if(hasRolled || isMoving) return;
    let count=0; 
    const inv = setInterval(() => {
        diceVisual.innerText = ['⚀','⚁','⚂','⚃','⚄','⚅'][count%6]; count++;
        if(count>8) { 
            clearInterval(inv); dice=Math.floor(Math.random()*6)+1; 
            diceVisual.innerText=dice; hasRolled=true; checkMoves(); 
        }
    }, 50);
}

function checkMoves() {
    const color = players[turnIdx]; let canMove=false;
    tokens[color].forEach(pos => { if((pos===-1 && dice===6) || (pos!==-1 && pos<999 && pos+dice<=56)) canMove=true; });
    if(canMove) { msg.innerText = "Select Token"; renderTokens(true); } else { msg.innerText = "No moves"; setTimeout(nextTurn, 1000); }
}

function moveToken(color, idx) {
    if(!hasRolled || isMoving) return;
    let pos = tokens[color][idx];
    if(pos===-1) { tokens[color][idx]=0; finalizeMove(); return; }
    
    isMoving=true; let moved=0;
    const inv = setInterval(() => {
        tokens[color][idx]++; moved++; renderTokens();
        if(moved===dice) { 
            clearInterval(inv); isMoving=false; 
            if(tokens[color][idx]===56) {
                tokens[color][idx]=999; 
                checkWinCondition(color);
            } else checkCutting(color, idx); 
        }
    }, 200);
}

function checkCutting(color, idx) {
    let abs = getGlobal(color, tokens[color][idx]);
    if(tokens[color][idx]<51 && !safeZones.includes(abs)) {
        players.forEach(p => { 
            if(p!==color) tokens[p].forEach((ep, ei) => { 
                if(ep!==-1 && ep<51 && getGlobal(p,ep)===abs) { tokens[p][ei]=-1; msg.innerText = `Cut ${p.toUpperCase()}!`; }
            }); 
        });
    }
    finalizeMove();
}

function checkWinCondition(color) {
    if(tokens[color].filter(t => t === 999).length === 4) {
        document.getElementById('winnerText').innerText = `${color.toUpperCase()} WINS!`;
        document.getElementById('winModal').style.display = 'flex';
    } else finalizeMove();
}

function finalizeMove() { 
    renderTokens(); hasRolled=false; 
    if(dice===6) { msg.innerText = "Rolled 6! Roll Again."; renderTokens(true); } 
    else setTimeout(nextTurn, 500); 
}

function nextTurn() { 
    turnIdx=(turnIdx+1)%players.length; hasRolled=false; updateUI(); renderTokens(); 
}

function updateUI() {
    const c = players[turnIdx];
    turnText.innerText = `${c.toUpperCase()}'S TURN`;
    turnText.style.color = c==='red'?'#ff4757':c==='green'?'#2ed573':c==='yellow'?'#ffa502':'#1e90ff';
    rollBtn.disabled=false; msg.innerText = "Roll Dice";
}

function getGlobal(color, rel) { return (rel+startOffsets[color])%52; }

function renderTokens(clickable=false) {
    document.querySelectorAll('.pawn').forEach(e=>e.remove());
    players.forEach(p => tokens[p].forEach((pos, idx) => {
        const d = document.createElement('div'); d.className = `pawn ${p}`;
        if(clickable && p===players[turnIdx] && ((pos===-1&&dice===6)||(pos!==-1&&pos<999&&pos+dice<=56))) { d.classList.add('active'); d.onclick=()=>moveToken(p,idx); }
        if(pos===-1) document.getElementById(`base-${p}-${idx}`).appendChild(d);
        else if(pos===999) document.getElementById(`home-${p}`).appendChild(d);
        else {
            let r,c;
            if(pos>50) {
                let s=pos-50; if(p==='red'){r=8;c=1+s} else if(p==='green'){c=8;r=1+s} else if(p==='yellow'){r=8;c=15-s} else {c=8;r=15-s}
            } else { let gc=globalPath[getGlobal(p,pos)]; if(gc) [r,c]=gc.split('-'); }
            if(r&&c) { board.appendChild(d); d.style.gridRow=r; d.style.gridColumn=c; }
        }
    }));
}
resetGame();