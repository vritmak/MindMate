import { useState, useEffect, useRef } from "react";
import { ArrowLeft, RotateCcw, Volume2, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getBestVoice, stopSpeaking } from "../../lib/voiceHelper";
import { useAuth } from "../../context/AuthContext";

const BOARD_SIZE = 36;

// Ladders: Start Tile -> End Tile
const LADDERS = {
  3: 16,
  8: 21,
  15: 26,
  22: 32,
};

// 4 Distinct Snakes with Custom Wavy S-Curves, Colors, and Head Orientations
const SNAKE_CONFIGS = [
  {
    id: "snake-18-6",
    start: 18,
    end: 6,
    // S-curve slithering down column 5, curving through column 4
    path: "M 550 350 C 460 390, 460 500, 550 550",
    head: { x: 550, y: 350, angle: -110 },
    tail: { x: 550, y: 550 },
    primaryColor: "#2D6A4F", // Emerald Green
    bellyColor: "#D8F3DC",
    eyeColor: "#1B4332",
  },
  {
    id: "snake-24-11",
    start: 24,
    end: 11,
    // Wavy curve across tiles 24 -> 11
    path: "M 50 250 C 140 260, 40 390, 150 450",
    head: { x: 50, y: 250, angle: 15 },
    tail: { x: 150, y: 450 },
    primaryColor: "#E76F51", // Warm Coral
    bellyColor: "#FFE3E0",
    eyeColor: "#9A3412",
  },
  {
    id: "snake-30-17",
    start: 30,
    end: 17,
    // Slithers down-left from tile 30 to 17
    path: "M 550 150 C 450 180, 560 300, 450 350",
    head: { x: 550, y: 150, angle: -140 },
    tail: { x: 450, y: 350 },
    primaryColor: "#7B2CBF", // Royal Purple
    bellyColor: "#F3E8FF",
    eyeColor: "#3C096C",
  },
  {
    id: "snake-34-20",
    start: 34,
    end: 20,
    // Big top snake slithering from tile 34 down to 20
    path: "M 250 50 C 360 60, 320 200, 450 250",
    head: { x: 250, y: 50, angle: 10 },
    tail: { x: 450, y: 250 },
    primaryColor: "#C1121F", // Crimson Red
    bellyColor: "#FDF0D5",
    eyeColor: "#780000",
  },
];

// Map lookup for game logic
const SNAKES = {
  18: 6,
  24: 11,
  30: 17,
  34: 20,
};

// Convert tile number (1-36) to SVG (X, Y) center on 600x600 grid
const getTileCenter = (tileNum) => {
  const idx = tileNum - 1;
  const rowFromBottom = Math.floor(idx / 6);
  let col = idx % 6;
  if (rowFromBottom % 2 === 1) {
    col = 5 - col; // Zigzag row
  }
  const rowFromTop = 5 - rowFromBottom;
  return {
    x: col * 100 + 50,
    y: rowFromTop * 100 + 50,
  };
};

export default function SnakesAndLadders() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const playerName = currentUser?.profile?.firstName || "You";

  const [playerPos, setPlayerPos] = useState(1);
  const [matePos, setMatePos] = useState(1);
  const [dice, setDice] = useState(1);
  const [turn, setTurn] = useState("player"); // "player", "speaking", "mate"
  const [isRolling, setIsRolling] = useState(false);
  const [gameLog, setGameLog] = useState(`Welcome ${playerName}! Roll the dice to start.`);
  const [winner, setWinner] = useState(null);

  const playerPosRef = useRef(1);
  const matePosRef = useRef(1);
  const winnerRef = useRef(null);

  useEffect(() => {
    playerPosRef.current = playerPos;
  }, [playerPos]);

  useEffect(() => {
    matePosRef.current = matePos;
  }, [matePos]);

  useEffect(() => {
    winnerRef.current = winner;
  }, [winner]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Sequential speech: only executes callback after voice finishes completely
  const speakSequential = (text, onDone) => {
    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = getBestVoice("en-US");
    utterance.rate = 0.86;

    let hasExecuted = false;
    const safeExecute = () => {
      if (!hasExecuted) {
        hasExecuted = true;
        if (onDone) onDone();
      }
    };

    utterance.onend = safeExecute;
    utterance.onerror = safeExecute;
    setTimeout(safeExecute, 6500); // Safety fallback

    window.speechSynthesis.speak(utterance);
  };

  const rollDice = () => Math.floor(Math.random() * 6) + 1;

  // 1. PLAYER'S TURN
  const handlePlayerTurn = () => {
    if (isRolling || winner || turn !== "player") return;

    setIsRolling(true);
    let tempRoll = 1;
    const rollInterval = setInterval(() => {
      tempRoll = rollDice();
      setDice(tempRoll);
    }, 70);

    setTimeout(() => {
      clearInterval(rollInterval);
      const finalRoll = rollDice();
      setDice(finalRoll);
      setIsRolling(false);
      setTurn("speaking");

      const currentPos = playerPosRef.current;
      let nextPos = currentPos + finalRoll;

      if (nextPos > BOARD_SIZE) {
        const msg = `${playerName}, you rolled a ${finalRoll}. You need an exact roll to land on tile 36.`;
        setGameLog(msg);
        speakSequential(msg, () => {
          setTimeout(startMateTurn, 1000);
        });
        return;
      }

      let message = `${playerName}, you rolled a ${finalRoll} and advanced to tile ${nextPos}.`;

      if (LADDERS[nextPos]) {
        const ladderEnd = LADDERS[nextPos];
        message = `${playerName}, you rolled a ${finalRoll}! You climbed the ladder on tile ${nextPos} all the way up to tile ${ladderEnd}!`;
        nextPos = ladderEnd;
      } else if (SNAKES[nextPos]) {
        const snakeEnd = SNAKES[nextPos];
        message = `${playerName}, you rolled a ${finalRoll}. Oh, a friendly snake caught you on tile ${nextPos} and slid down to tile ${snakeEnd}.`;
        nextPos = snakeEnd;
      }

      setPlayerPos(nextPos);
      playerPosRef.current = nextPos;
      setGameLog(message);

      if (nextPos === BOARD_SIZE) {
        setWinner(playerName);
        winnerRef.current = playerName;
        speakSequential(`Hooray ${playerName}! You reached tile 36 and won the game!`);
        return;
      }

      speakSequential(message, () => {
        setTimeout(startMateTurn, 1200);
      });
    }, 750);
  };

  // 2. MATE'S TURN
  const startMateTurn = () => {
    if (winnerRef.current) return;
    setTurn("mate");

    setIsRolling(true);
    let tempRoll = 1;
    const rollInterval = setInterval(() => {
      tempRoll = rollDice();
      setDice(tempRoll);
    }, 70);

    setTimeout(() => {
      clearInterval(rollInterval);
      const finalRoll = rollDice();
      setDice(finalRoll);
      setIsRolling(false);

      const currentPos = matePosRef.current;
      let nextPos = currentPos + finalRoll;

      if (nextPos > BOARD_SIZE) {
        const msg = `Mate rolled a ${finalRoll} and stays on tile ${currentPos}.`;
        setGameLog(msg);
        speakSequential(msg, () => {
          setTurn("player");
        });
        return;
      }

      let message = `Mate rolled a ${finalRoll} and moved to tile ${nextPos}.`;

      if (LADDERS[nextPos]) {
        const ladderEnd = LADDERS[nextPos];
        message = `Mate rolled a ${finalRoll} and climbed the ladder on tile ${nextPos} up to tile ${ladderEnd}!`;
        nextPos = ladderEnd;
      } else if (SNAKES[nextPos]) {
        const snakeEnd = SNAKES[nextPos];
        message = `Mate rolled a ${finalRoll} and slid down a snake on tile ${nextPos} to tile ${snakeEnd}.`;
        nextPos = snakeEnd;
      }

      setMatePos(nextPos);
      matePosRef.current = nextPos;
      setGameLog(message);

      if (nextPos === BOARD_SIZE) {
        setWinner("Mate");
        winnerRef.current = "Mate";
        speakSequential("Mate reached tile 36! Good game! Would you like to play again?");
        return;
      }

      speakSequential(message, () => {
        setTurn("player");
      });
    }, 750);
  };

  const restartGame = () => {
    stopSpeaking();
    setPlayerPos(1);
    setMatePos(1);
    playerPosRef.current = 1;
    matePosRef.current = 1;
    winnerRef.current = null;
    setDice(1);
    setTurn("player");
    setWinner(null);
    setGameLog(`New game! Your turn to roll, ${playerName}.`);
  };

  const generateGrid = () => {
    const rows = [];
    let count = BOARD_SIZE;
    for (let r = 0; r < 6; r++) {
      const row = [];
      for (let c = 0; c < 6; c++) {
        row.push(count);
        count--;
      }
      if (r % 2 !== 0) row.reverse();
      rows.push(row);
    }
    return rows;
  };

  return (
    <div className="max-w-5xl mx-auto py-6 md:py-10 px-4 animate-in fade-in duration-700">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          onClick={() => {
            stopSpeaking();
            navigate("/games");
          }}
          className="flex items-center gap-2 text-mind-blue font-bold text-2xl underline underline-offset-8"
        >
          <ArrowLeft size={32} /> Back to Games
        </button>

        <button
          onClick={restartGame}
          className="flex items-center gap-2 bg-white border-2 border-gray-200 px-6 py-2.5 rounded-2xl font-bold text-xl text-gray-700 hover:text-mind-blue hover:border-mind-blue shadow-sm active:scale-95 transition-all"
        >
          <RotateCcw size={22} /> New Game
        </button>
      </div>

      <div className="bg-white p-6 md:p-12 rounded-[50px] shadow-2xl border-b-[16px] border-mind-green">
        <header className="text-center mb-6 space-y-2">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 font-serif">
            Snakes &amp; Ladders
          </h1>
          <p className="text-xl md:text-2xl text-gray-500 font-medium">
            Take turns with Mate. Climb the ladders 🪜, watch out for the snakes 🐍, and reach tile 36!
          </p>
        </header>

        {/* Players Turn Status */}
        <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto mb-6 text-center">
          <div
            className={`p-4 rounded-3xl border-4 transition-all ${
              turn === "player" && !winner
                ? "bg-blue-50 border-mind-blue scale-105 shadow-md"
                : "bg-gray-50 border-gray-200 opacity-75"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 rounded-full bg-mind-blue inline-block"></span>
              <p className="text-2xl font-black text-gray-800">{playerName}</p>
            </div>
            <p className="text-lg font-bold text-mind-blue mt-1">Tile: {playerPos}</p>
          </div>

          <div
            className={`p-4 rounded-3xl border-4 transition-all ${
              turn === "mate" && !winner
                ? "bg-purple-50 border-purple-500 scale-105 shadow-md"
                : "bg-gray-50 border-gray-200 opacity-75"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-600 inline-block"></span>
              <p className="text-2xl font-black text-gray-800">Mate</p>
            </div>
            <p className="text-lg font-bold text-purple-600 mt-1">Tile: {matePos}</p>
          </div>
        </div>

        {/* --- THE BOARD WITH UPGRADED SNAKES & LADDERS --- */}
        <div className="max-w-2xl mx-auto border-4 border-amber-300 rounded-[35px] p-3 bg-amber-50 shadow-inner mb-6 relative select-none">
          
          {/* SVG Overlay: Renders visual wooden ladders and slithering snakes */}
          <svg
            viewBox="0 0 600 600"
            className="absolute inset-0 w-full h-full pointer-events-none z-10 p-3"
          >
            <defs>
              <filter id="boardShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="3" dy="4" stdDeviation="3" floodOpacity="0.35" />
              </filter>
            </defs>

            {/* 1. LADDERS (Wooden Rails with Cross Rungs) */}
            {Object.entries(LADDERS).map(([start, end]) => {
              const p1 = getTileCenter(parseInt(start));
              const p2 = getTileCenter(parseInt(end));
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const numRungs = Math.max(3, Math.floor(dist / 35));
              const offset = 11;
              const nx = (-dy / dist) * offset;
              const ny = (dx / dist) * offset;

              return (
                <g key={`ladder-${start}-${end}`} filter="url(#boardShadow)">
                  {/* Rails */}
                  <line
                    x1={p1.x - nx}
                    y1={p1.y - ny}
                    x2={p2.x - nx}
                    y2={p2.y - ny}
                    stroke="#2D6A4F"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <line
                    x1={p1.x + nx}
                    y1={p1.y + ny}
                    x2={p2.x + nx}
                    y2={p2.y + ny}
                    stroke="#2D6A4F"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Rungs */}
                  {Array.from({ length: numRungs }).map((_, i) => {
                    const t = (i + 1) / (numRungs + 1);
                    const rx = p1.x + dx * t;
                    const ry = p1.y + dy * t;
                    return (
                      <line
                        key={`rung-${i}`}
                        x1={rx - nx}
                        y1={ry - ny}
                        x2={rx + nx}
                        y2={ry + ny}
                        stroke="#52B788"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* 2. UPGRADED SNAKES (Slithering Wavy S-Bodies with Scales, Eyes, and Tongue) */}
            {SNAKE_CONFIGS.map((snake) => (
              <g key={snake.id} filter="url(#boardShadow)">
                {/* Outer Snake Body */}
                <path
                  d={snake.path}
                  fill="none"
                  stroke={snake.primaryColor}
                  strokeWidth="15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Inner Belly Scales / Segment Stripe */}
                <path
                  d={snake.path}
                  fill="none"
                  stroke={snake.bellyColor}
                  strokeWidth="5"
                  strokeDasharray="9 6"
                  strokeLinecap="round"
                />

                {/* Snake Tail Tip (Pointy / Tapered) */}
                <circle cx={snake.tail.x} cy={snake.tail.y} r="4" fill={snake.primaryColor} />

                {/* Snake Head Group (Rotated & Decorated) */}
                <g
                  transform={`translate(${snake.head.x}, ${snake.head.y}) rotate(${snake.head.angle})`}
                >
                  {/* Flicking Red Forked Tongue */}
                  <path
                    d="M 12 0 L 22 0 M 22 0 L 26 -4 M 22 0 L 26 4"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Rounded Snake Head Base */}
                  <ellipse cx="2" cy="0" rx="14" ry="11" fill={snake.primaryColor} />

                  {/* Cute Alert Cartoon Eyes */}
                  <circle cx="5" cy="-5" r="4" fill="#FFFFFF" />
                  <circle cx="5" cy="5" r="4" fill="#FFFFFF" />
                  {/* Eye Pupils */}
                  <circle cx="6" cy="-5" r="2.2" fill={snake.eyeColor} />
                  <circle cx="6" cy="5" r="2.2" fill={snake.eyeColor} />
                  {/* Eye Highlights */}
                  <circle cx="6.8" cy="-6" r="0.9" fill="#FFFFFF" />
                  <circle cx="6.8" cy="4" r="0.9" fill="#FFFFFF" />
                </g>
              </g>
            ))}
          </svg>

          {/* Grid of 36 Tiles */}
          <div className="grid grid-cols-6 gap-2 relative z-0">
            {generateGrid().flat().map((tileNum) => {
              const isPlayerHere = playerPos === tileNum;
              const isMateHere = matePos === tileNum;
              const ladderTarget = LADDERS[tileNum];
              const snakeTarget = SNAKES[tileNum];

              let tileBg = "bg-white";
              if (tileNum === BOARD_SIZE) tileBg = "bg-yellow-200 border-2 border-yellow-400";
              else if (ladderTarget) tileBg = "bg-green-50 border-2 border-green-300";
              else if (snakeTarget) tileBg = "bg-red-50 border-2 border-red-300";

              return (
                <div
                  key={tileNum}
                  className={`aspect-square rounded-2xl flex flex-col items-center justify-between p-1.5 md:p-2 border border-amber-200 shadow-sm relative ${tileBg}`}
                >
                  <div className="w-full flex justify-between items-start leading-none">
                    <span className="text-base md:text-xl font-black text-gray-700">
                      {tileNum}
                    </span>

                    {/* Destination Badges */}
                    {ladderTarget && (
                      <span className="text-[10px] md:text-xs font-black bg-mind-green text-white px-1.5 py-0.5 rounded-md shadow-sm">
                        🪜➔{ladderTarget}
                      </span>
                    )}
                    {snakeTarget && (
                      <span className="text-[10px] md:text-xs font-black bg-red-600 text-white px-1.5 py-0.5 rounded-md shadow-sm">
                        🐍➔{snakeTarget}
                      </span>
                    )}
                    {tileNum === BOARD_SIZE && <span className="text-lg">🏆</span>}
                  </div>

                  {/* Player & Mate Tokens */}
                  <div className="flex gap-1.5 items-center justify-center my-auto">
                    {isPlayerHere && (
                      <span
                        className="w-7 h-7 md:w-9 md:h-9 rounded-full bg-mind-blue border-2 border-white shadow-lg flex items-center justify-center text-sm md:text-base font-black text-white"
                        title={playerName}
                      >
                        P
                      </span>
                    )}
                    {isMateHere && (
                      <span
                        className="w-7 h-7 md:w-9 md:h-9 rounded-full bg-purple-600 border-2 border-white shadow-lg flex items-center justify-center text-sm md:text-base font-black text-white"
                        title="Mate"
                      >
                        M
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* --- ANNOUNCEMENT LOG WITH REPLAY BUTTON --- */}
        <div className="max-w-xl mx-auto mb-6 bg-blue-50 border-2 border-blue-200 rounded-3xl p-5 text-center flex items-center justify-between gap-4 shadow-sm">
          <p className="text-2xl font-serif text-gray-800 font-bold flex-1 leading-snug">
            "{gameLog}"
          </p>
          <button
            onClick={() => speakSequential(gameLog)}
            className="p-3 bg-white text-mind-blue rounded-2xl shadow-sm hover:scale-105 active:scale-95 transition-all flex-shrink-0"
            title="Hear again"
          >
            <Volume2 size={28} />
          </button>
        </div>

        {/* --- DICE DISPLAY & CONTROLS --- */}
        {!winner ? (
          <div className="max-w-md mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-4 bg-gray-100 px-8 py-3 rounded-3xl border-2 border-gray-200 shadow-inner">
              <span className="text-gray-400 font-bold text-xl uppercase">Dice:</span>
              <span className="text-5xl font-black text-gray-900 tracking-wider">
                {isRolling ? "🎲" : dice}
              </span>
            </div>

            <button
              onClick={handlePlayerTurn}
              disabled={isRolling || turn !== "player"}
              className={`w-full py-7 rounded-[35px] text-3xl font-black shadow-xl transition-all border-b-[8px] active:translate-y-1 active:border-b-0 ${
                turn === "player" && !isRolling
                  ? "bg-mind-green text-white border-green-800 hover:brightness-110 active:scale-95 cursor-pointer"
                  : "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed"
              }`}
            >
              {isRolling
                ? "Rolling Dice..."
                : turn === "player"
                ? "🎲 Roll Dice"
                : "Mate is taking turn..."}
            </button>
          </div>
        ) : (
          /* --- VICTORY BANNER --- */
          <div className="max-w-md mx-auto text-center bg-green-50 border-4 border-mind-green p-8 rounded-[40px] space-y-4 animate-in zoom-in">
            <Trophy size={64} className="text-mind-green mx-auto" />
            <h2 className="text-4xl font-black text-gray-900 font-serif">
              {winner === playerName ? "🎉 You Won!" : "Mate Reached Tile 36!"}
            </h2>
            <p className="text-2xl text-gray-600 font-medium">
              {winner === playerName
                ? "Congratulations! You conquered the board."
                : "Mate won this round! Would you like a rematch?"}
            </p>
            <button
              onClick={restartGame}
              className="w-full bg-mind-green text-white py-6 rounded-[30px] text-3xl font-black shadow-xl hover:brightness-110 active:scale-95 transition-all"
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}