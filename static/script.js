const board = document.getElementById('board');
let currentPlayer = 1, p1Pos = 1, p2Pos = 1, gameMode = 'pvp', totalBoxes = 100;

// Levels Configuration
const levels = {
    easy: {total:50, rows:5, snakes:{48:12,35:5,22:2}, ladders:{3:20,15:35,30:45}},
    medium: {total:100, rows:10, snakes:{99:7,92:35,78:39,45:5,30:10}, ladders:{4:14,9:31,21:42,28:84,51:67,71:91}},
    hard: {total:100, rows:10, snakes:{98:2,95:50,92:70,85:20,75:10,50:5}, ladders:{5:10,20:30}}
};
let activeSnakes = levels.medium.snakes, activeLadders = levels.medium.ladders;

// --- SETUP ---
function setGameMode() { gameMode = document.getElementById('gameMode').value; resetGame(); }
function changeLevel() { 
    const d = levels[document.getElementById('levelSelect').value]; 
    totalBoxes=d.total; activeSnakes=d.snakes; activeLadders=d.ladders; 
    board.style.gridTemplateRows=`repeat(${d.rows}, 50px)`; 
    resetGame(); 
}

function resetGame() { 
    p1Pos = 1; p2Pos = 1; currentPlayer = 1;
    document.getElementById('p1-pos').innerText = 1;
    document.getElementById('p2-pos').innerText = 1;
    document.getElementById('gameStatus').innerText = "Player 1's Turn";
    document.getElementById('winModal').style.display = 'none';
    generateBoard(totalBoxes === 50 ? 5 : 10);
    updateBoard();
}

function generateBoard(rows) {
    board.innerHTML = '';
    // Zig-Zag Logic: 100 at top, 1 at bottom
    for(let r=rows; r>=1; r--) {
        let boxs = [];
        for(let c=1; c<=10; c++) boxs.push((r-1)*10+c);
        if(r%2===0) boxs.reverse(); // Reverse even rows
        
        boxs.forEach(n => {
            const b = document.createElement('div'); b.className = 'box'; b.id = `box-${n}`;
            b.innerHTML = `<span class="box-number">${n}</span>`;
            if(activeSnakes[n]) b.classList.add('snake-start'); 
            if(activeLadders[n]) b.classList.add('ladder-start');
            board.appendChild(b);
        });
    }
}

function updateBoard() {
    document.querySelectorAll('.token').forEach(t=>t.remove());
    // Only draw if box exists (safe check)
    if(document.getElementById(`box-${p1Pos}`)) 
        document.getElementById(`box-${p1Pos}`).innerHTML+=`<div class="token p1-token"></div>`;
    if(document.getElementById(`box-${p2Pos}`)) 
        document.getElementById(`box-${p2Pos}`).innerHTML+=`<div class="token p2-token"></div>`;
}

// --- GAMEPLAY ---
function rollDice() {
    const btn=document.getElementById('rollBtn'), res=document.getElementById('diceResult');
    if(btn.disabled && currentPlayer===1) return;
    
    btn.disabled=true; 
    let count = 0;
    const anim = setInterval(() => {
        res.innerText = `🎲 ${Math.floor(Math.random()*6)+1}`;
        count++;
        if(count > 10) {
            clearInterval(anim);
            const val = Math.floor(Math.random()*6)+1;
            res.innerText = `🎲 ${val}`;
            moveToken(val);
        }
    }, 50);
}

function moveToken(steps) {
    let moved=0;
    // Animate 1 step at a time
    const inv = setInterval(() => {
        if(currentPlayer===1) p1Pos++; else p2Pos++;
        moved++; 
        updateBoard();
        document.getElementById(currentPlayer===1?'p1-pos':'p2-pos').innerText = currentPlayer===1?p1Pos:p2Pos;
        
        // WIN CHECK
        if((currentPlayer===1?p1Pos:p2Pos) >= totalBoxes) { 
            clearInterval(inv); 
            document.getElementById('winnerText').innerText = `PLAYER ${currentPlayer} WINS!`;
            document.getElementById('winModal').style.display = 'flex';
            return; 
        }

        if(moved>=steps) { 
            clearInterval(inv); 
            checkRules(); 
        }
    }, 200);
}

function checkRules() {
    let curr = currentPlayer===1?p1Pos:p2Pos, final=curr;
    if(activeSnakes[curr]) final=activeSnakes[curr]; 
    else if(activeLadders[curr]) final=activeLadders[curr];
    
    if(final!==curr) { 
        setTimeout(()=>{ 
            if(currentPlayer===1) p1Pos=final; else p2Pos=final; 
            updateBoard(); 
            document.getElementById(currentPlayer===1?'p1-pos':'p2-pos').innerText = final;
            switchTurn(); 
        }, 500); 
    }
    else switchTurn();
}

function switchTurn() {
    currentPlayer = currentPlayer===1?2:1;
    document.getElementById('gameStatus').innerText = `Player ${currentPlayer}'s Turn`;
    document.getElementById('p1-panel').classList.toggle('active'); 
    document.getElementById('p2-panel').classList.toggle('active');
    
    const btn = document.getElementById('rollBtn');
    if(gameMode==='pvc' && currentPlayer===2) { 
        btn.disabled=true; 
        document.getElementById('gameStatus').innerText = "🤖 AI Rolling...";
        setTimeout(rollDice, 1000); 
    } else {
        btn.disabled=false;
    }
}

// Start Game
resetGame();