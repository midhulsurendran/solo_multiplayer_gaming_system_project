const boardElement = document.getElementById('chessBoard');
const turnIndicator = document.getElementById('turn-indicator');
const winModal = document.getElementById('winModal');
const winnerText = document.getElementById('winnerText');

let selectedSquare = null;
let turn = 'white'; 
let isAIEnabled = false;

// 8x8 Board Setup
let boardState = [
    ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'], // Black
    ['♟', '♟', '♟', '♟', '♟', '♟', '♟', '♟'],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['♙', '♙', '♙', '♙', '♙', '♙', '♙', '♙'], // White
    ['♖', '♘', '♗', '♕', '♔', '♗', '♘', '♖']
];

// --- 1. SETUP ---
function toggleAI() {
    isAIEnabled = !isAIEnabled;
    document.getElementById('ai-btn').innerText = isAIEnabled ? "AI: ON" : "Enable AI (OFF)";
    if(isAIEnabled && turn === 'black') makeAIMove();
}

function drawBoard() {
    boardElement.innerHTML = '';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const square = document.createElement('div');
            square.classList.add('square');
            square.classList.add((r + c) % 2 === 0 ? 'light' : 'dark');
            square.dataset.row = r;
            square.dataset.col = c;
            
            const piece = boardState[r][c];
            if (piece) square.innerText = piece;
            
            square.addEventListener('click', handleSquareClick);
            boardElement.appendChild(square);
        }
    }
}

// --- 2. GAMEPLAY ---
function handleSquareClick(e) {
    if(isAIEnabled && turn === 'black') return; 

    const square = e.target;
    const r = parseInt(square.dataset.row);
    const c = parseInt(square.dataset.col);
    const piece = boardState[r][c];

    // Select Piece
    if (!selectedSquare) {
        if (!piece) return;
        if (getPieceColor(piece) !== turn) return;
        selectSquare(square);
    } 
    // Move Piece
    else {
        const startR = parseInt(selectedSquare.dataset.row);
        const startC = parseInt(selectedSquare.dataset.col);
        const movingPiece = boardState[startR][startC];

        // Clicked same square? Deselect
        if (startR === r && startC === c) { clearSelection(); return; }
        
        // Clicked own piece? Switch selection
        if (piece && getPieceColor(piece) === turn) {
            clearSelection(); selectSquare(square); return;
        }

        // Validate Move
        if (isValidMove(startR, startC, r, c, movingPiece)) {
            executeMove(startR, startC, r, c, movingPiece);
            if(isAIEnabled) setTimeout(makeAIMove, 800);
        } else {
            // Invalid move flash
            square.style.backgroundColor = 'red';
            setTimeout(drawBoard, 200);
        }
    }
}

function executeMove(sr, sc, er, ec, piece) {
    const target = boardState[er][ec];
    
    // CHECKMATE DETECTION (Capture King)
    if (target === '♔' || target === '♚') {
        showWin(turn);
        return;
    }

    // Move Logic
    boardState[er][ec] = piece;
    boardState[sr][sc] = '';
    
    // Switch Turn
    turn = (turn === 'white') ? 'black' : 'white';
    turnIndicator.innerText = `Turn: ${turn.charAt(0).toUpperCase() + turn.slice(1)}`;
    clearSelection();
    drawBoard();
}

function showWin(winner) {
    winModal.style.display = "flex";
    winnerText.innerText = `${winner.toUpperCase()} WINS!`;
}

// --- 3. AI ---
function makeAIMove() {
    let allMoves = [];
    // Find all possible moves for Black
    for(let r=0; r<8; r++) {
        for(let c=0; c<8; c++) {
            if(getPieceColor(boardState[r][c]) === 'black') {
                for(let tr=0; tr<8; tr++) {
                    for(let tc=0; tc<8; tc++) {
                        if(isValidMove(r, c, tr, tc, boardState[r][c])) {
                            // Prioritize capturing King
                            if(boardState[tr][tc] === '♔') {
                                executeMove(r, c, tr, tc, boardState[r][c]);
                                return;
                            }
                            allMoves.push({sr:r, sc:c, er:tr, ec:tc});
                        }
                    }
                }
            }
        }
    }
    
    if(allMoves.length > 0) {
        const m = allMoves[Math.floor(Math.random() * allMoves.length)];
        executeMove(m.sr, m.sc, m.er, m.ec, boardState[m.sr][m.sc]);
    }
}

// --- 4. STRICT CHESS RULES ---
function getPieceColor(p) { 
    if(!p) return null; 
    return ['♙','♖','♘','♗','♕','♔'].includes(p) ? 'white' : 'black'; 
}

function isValidMove(sr, sc, er, ec, piece) {
    const dx = Math.abs(er - sr);
    const dy = Math.abs(ec - sc);
    const target = boardState[er][ec];
    const color = getPieceColor(piece);

    // Rule 1: Cannot capture own piece
    if (target && getPieceColor(target) === color) return false;

    // Rule 2: Piece Specifics
    
    // PAWN ♟
    if (piece === '♙' || piece === '♟') {
        const dir = (color === 'white') ? -1 : 1;
        const startRow = (color === 'white') ? 6 : 1;
        
        // Move 1 step forward (No capture)
        if (sc === ec && er === sr + dir && !target) return true;
        
        // Move 2 steps forward (Start only, path must be clear)
        if (sc === ec && er === sr + dir*2 && sr === startRow && !target && !boardState[sr+dir][sc]) return true;
        
        // Capture Diagonal
        if (Math.abs(sc - ec) === 1 && er === sr + dir && target) return true;
        
        return false;
    }

    // ROOK ♜ (Straight)
    if (piece === '♖' || piece === '♜') {
        if (sr !== er && sc !== ec) return false;
        return isPathClear(sr, sc, er, ec);
    }

    // BISHOP ♝ (Diagonal)
    if (piece === '♗' || piece === '♝') {
        if (dx !== dy) return false;
        return isPathClear(sr, sc, er, ec);
    }

    // QUEEN ♛ (Straight + Diagonal)
    if (piece === '♕' || piece === '♛') {
        if (sr !== er && sc !== ec && dx !== dy) return false;
        return isPathClear(sr, sc, er, ec);
    }

    // KNIGHT ♞ (L-Shape, can jump)
    if (piece === '♘' || piece === '♞') {
        return (dx === 2 && dy === 1) || (dx === 1 && dy === 2);
    }

    // KING ♚ (1 Step)
    if (piece === '♔' || piece === '♚') {
        return dx <= 1 && dy <= 1;
    }

    return false;
}

// Ensure no pieces block the path (except for Knights)
function isPathClear(r1, c1, r2, c2) {
    const stepR = Math.sign(r2 - r1);
    const stepC = Math.sign(c2 - c1);
    let r = r1 + stepR;
    let c = c1 + stepC;
    
    while (r !== r2 || c !== c2) {
        if (boardState[r][c] !== '') return false; // Blocked
        r += stepR;
        c += stepC;
    }
    return true;
}

function selectSquare(sq) { selectedSquare = sq; sq.classList.add('selected'); }
function clearSelection() { if(selectedSquare) selectedSquare.classList.remove('selected'); selectedSquare = null; }

drawBoard();