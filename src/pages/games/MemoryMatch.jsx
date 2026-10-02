import { useState, useEffect } from "react";
import { ArrowLeft, RefreshCw, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getBestVoice, stopSpeaking } from "../../lib/voiceHelper";

// 8 unique pairs = 16 cards total
const CARD_ITEMS = [
  { id: "tea", label: "Tea Cup", icon: "☕" },
  { id: "piano", label: "Piano", icon: "🎹" },
  { id: "camera", label: "Camera", icon: "📷" },
  { id: "rose", label: "Rose", icon: "🌹" },
  { id: "book", label: "Book", icon: "📖" },
  { id: "bicycle", label: "Bicycle", icon: "🚲" },
  { id: "clock", label: "Clock", icon: "🕰️" },
  { id: "sunflower", label: "Sunflower", icon: "🌻" },
];

export default function MemoryMatch() {
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);

  const startNewGame = () => {
    stopSpeaking();
    const deck = [...CARD_ITEMS, ...CARD_ITEMS]
      .map((item, index) => ({
        uniqueId: index,
        ...item,
      }))
      .sort(() => Math.random() - 0.5);

    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setIsWon(false);
  };

  useEffect(() => {
    startNewGame();
    return () => stopSpeaking();
  }, []);

  const speak = (text) => {
    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = getBestVoice("en-US");
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  };

  const handleCardClick = (index) => {
    if (
      flipped.length === 2 ||
      flipped.includes(index) ||
      matched.includes(cards[index].id)
    ) {
      return;
    }

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = newFlipped;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];

      if (firstCard.id === secondCard.id) {
        const nextMatched = [...matched, firstCard.id];
        setMatched(nextMatched);
        setFlipped([]);
        speak(`You found the pair of ${firstCard.label}!`);

        if (nextMatched.length === CARD_ITEMS.length) {
          setIsWon(true);
          speak("Splendid! You completed the card match.");
        }
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 md:py-12 px-4 animate-in fade-in duration-700">
      {/* --- TOP BAR --- */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={() => {
            stopSpeaking();
            navigate("/games");
          }}
          className="flex items-center gap-2 text-mind-blue font-bold text-2xl underline underline-offset-8 decoration-2"
        >
          <ArrowLeft size={32} /> Back to Games
        </button>

        <div className="flex items-center gap-4">
          <span className="bg-blue-50 text-mind-blue border-2 border-blue-200 px-6 py-2.5 rounded-2xl font-bold text-xl md:text-2xl shadow-sm">
            Turns: <strong className="font-black text-3xl">{moves}</strong>
          </span>

          <button
            onClick={startNewGame}
            className="flex items-center gap-2 bg-white border-2 border-gray-200 px-6 py-2.5 rounded-2xl font-bold text-xl text-gray-700 hover:text-mind-blue hover:border-mind-blue shadow-sm active:scale-95 transition-all"
          >
            <RefreshCw size={22} /> Reset Cards
          </button>
        </div>
      </div>

      {/* --- MAIN GAME CONTAINER --- */}
      <div className="bg-white p-6 md:p-12 rounded-[50px] shadow-2xl border-b-[16px] border-mind-blue">
        <header className="text-center mb-10 space-y-2">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 font-serif leading-tight">
            Memory Card Match
          </h1>
          <p className="text-2xl text-gray-500 font-medium">
            Turn over two cards at a time to find matching pairs. Take your time!
          </p>
        </header>

        {/* 
            LARGE CARDS GRID (16 CARDS):
            - 2 cols on mobile
            - 3 cols on small tablets
            - 4 cols on laptops & desktop
            Cards are large, tactile, and clear to read.
        */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto">
          {cards.map((card, index) => {
            const isCardFlipped =
              flipped.includes(index) || matched.includes(card.id);
            const isCardMatched = matched.includes(card.id);

            return (
              <button
                key={card.uniqueId}
                onClick={() => handleCardClick(index)}
                disabled={isCardMatched}
                className={`min-h-[160px] md:min-h-[190px] rounded-[32px] p-4 flex flex-col items-center justify-center transition-all duration-200 border-4 active:scale-95 shadow-md ${
                  isCardFlipped
                    ? isCardMatched
                      ? "bg-green-50 border-mind-green scale-100"
                      : "bg-blue-50 border-mind-blue scale-105 shadow-xl"
                    : "bg-gray-100 hover:bg-gray-200 border-gray-200 hover:border-gray-300 cursor-pointer"
                }`}
              >
                {isCardFlipped ? (
                  <div className="flex flex-col items-center justify-center gap-2 animate-in zoom-in-75 duration-150">
                    <span className="text-5xl md:text-6xl select-none leading-none">
                      {card.icon}
                    </span>
                    <span className="text-xl md:text-2xl font-black text-gray-800 font-serif leading-tight mt-2 text-center">
                      {card.label}
                    </span>
                  </div>
                ) : (
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center shadow-inner">
                    <span className="text-3xl md:text-4xl font-black text-gray-400 select-none">
                      ?
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* --- VICTORY BANNER --- */}
        {isWon && (
          <div className="mt-12 bg-green-50 border-4 border-mind-green p-8 rounded-[40px] text-center space-y-4 animate-in zoom-in">
            <Trophy size={64} className="text-mind-green mx-auto" />
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 font-serif">
              Splendid Work!
            </h2>
            <p className="text-2xl md:text-3xl text-gray-600 font-medium">
              You found all 8 pairs in <span className="text-mind-green font-black">{moves}</span> turns.
            </p>
            <button
              onClick={startNewGame}
              className="bg-mind-green text-white px-10 py-5 rounded-[28px] text-3xl font-black shadow-xl hover:brightness-110 active:scale-95 transition-all mt-2"
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}