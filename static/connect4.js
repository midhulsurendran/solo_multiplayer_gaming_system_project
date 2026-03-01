const ROWS=6, COLS=7; 
let currentPlayer='red', board=[], gameActive=true;

const boardEl=document.getElementById('board');
const selectorsEl=document.getElementById('column-selectors');
const turnText=document.getElementById('turn-indicator');
const winModal=document.getElementById('winModal');
const winnerText=document.getElementById('winnerText');

function initGame() { 
    board=Array(ROWS).fill(null).map(()=>Array(COLS).fill(null)); 
    gameActive=true; currentPlayer='red'; winModal.style.display = 'none';
    updateTurn(); renderBoard(); createSelectors(); 
}

function renderBoard() {
    boardEl.innerHTML = '';
    for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) {
        const s=document.createElement('div'); s.className='slot';
        if(board[r][c]) s.classList.add(board[r][c]);
        boardEl.appendChild(s);
    }
}

function createSelectors() {
    selectorsEl.innerHTML='';
    for(let c=0;c<COLS;c++) { 
        const s=document.createElement('div'); s.className='col-select'; 
        s.onclick=()=>dropPiece(c); selectorsEl.appendChild(s); 
    }
}

function dropPiece(c) {
    if(!gameActive) return;
    for(let r=ROWS-1;r>=0;r--) if(!board[r][c]) {
        board[r][c]=currentPlayer; renderBoard();
        if(checkWin(r,c)) { 
            winnerText.innerText = `${currentPlayer.toUpperCase()} WINS!`;
            winnerText.style.color = currentPlayer==='red'?'#e74c3c':'#f1c40f';
            winModal.style.display = 'flex';
            gameActive=false; 
        } else { currentPlayer=currentPlayer==='red'?'yellow':'red'; updateTurn(); }
        return;
    }
    alert("Column Full!");
}

function checkWin(r,c) {
    const p=board[r][c], dirs=[[0,1],[1,0],[1,1],[1,-1]];
    for(let[dr,dc] of dirs) {
        let count=1;
        for(let i=1;i<4;i++) { let nr=r+dr*i, nc=c+dc*i; if(nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&board[nr][nc]===p) count++; else break; }
        for(let i=1;i<4;i++) { let nr=r-dr*i, nc=c-dc*i; if(nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&board[nr][nc]===p) count++; else break; }
        if(count>=4) return true;
    } return false;
}

function updateTurn() { 
    turnText.innerText = `Player ${currentPlayer==='red'?"1 (Red)":"2 (Yellow)"}'s Turn`; 
    turnText.style.color = currentPlayer==='red'?'#e74c3c':'#f1c40f';
}

initGame();