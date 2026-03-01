from flask import Flask, render_template

app = Flask(__name__)

# --- MAIN MENU ---
@app.route('/')
def home():
    return render_template('index.html')

# --- MULTIPLAYER & STRATEGY GAMES ---
@app.route('/snake')
def snake_game():
    return render_template('snake.html')

@app.route('/chess')
def chess_game():
    return render_template('chess.html')

@app.route('/ludo')
def ludo_game():
    return render_template('ludo.html')

@app.route('/connect4')
def connect4_game():
    return render_template('connect4.html')

# --- SOLO MINI-GAMES ---
@app.route('/tictactoe')
def tictactoe_game():
    return render_template('tictactoe.html')

@app.route('/memory')
def memory_game():
    return render_template('memory.html')

@app.route('/rps')
def rps_game():
    return render_template('rps.html')

@app.route('/whack')
def whack_game():
    return render_template('whack.html')

if __name__ == '__main__':
    app.run(debug=True)