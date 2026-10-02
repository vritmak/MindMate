import { useNavigate } from "react-router-dom";
import { ArrowLeft, Sparkles, Brain, Dices, ChevronRight } from "lucide-react";

export default function GameHub() {
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-10 animate-in fade-in duration-700">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-mind-blue font-bold text-2xl underline underline-offset-8"
      >
        <ArrowLeft size={32} /> Back to Dashboard
      </button>

      <header className="text-center space-y-4">
        <div className="bg-yellow-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-yellow-200">
          <Sparkles size={48} className="text-yellow-600" />
        </div>
        <h1 className="text-6xl md:text-7xl font-black text-gray-900 font-serif tracking-tight">
          Mind Games
        </h1>
        <p className="text-2xl text-gray-500 font-medium italic">
          "Relaxing, friendly games designed to exercise your memory and focus."
        </p>
      </header>

      <div className="grid gap-8">
        {/* GAME 1: MEMORY CARDS */}
        <button
          onClick={() => navigate("/games/memory-match")}
          className="w-full bg-white p-10 rounded-[50px] shadow-2xl border-4 border-transparent hover:border-mind-blue transition-all flex flex-col md:flex-row items-center gap-8 text-left group border-b-[16px] border-blue-100"
        >
          <div className="bg-mind-blue p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <Brain size={64} />
          </div>
          <div className="flex-1">
            <div className="inline-block bg-blue-100 text-mind-blue px-4 py-1 rounded-full text-base font-bold mb-2">
              Memory &amp; Recall
            </div>
            <h2 className="text-4xl font-black text-gray-900 font-serif mb-2">
              Memory Card Match
            </h2>
            <p className="text-xl text-gray-500 font-medium leading-relaxed">
              Flip over pleasant cards to find pairs of musical instruments, roses, cameras, and tea cups.
            </p>
          </div>
          <ChevronRight size={50} className="text-gray-300 hidden md:block" />
        </button>

        {/* GAME 2: SNAKES AND LADDERS */}
        <button
          onClick={() => navigate("/games/snakes-and-ladders")}
          className="w-full bg-white p-10 rounded-[50px] shadow-2xl border-4 border-transparent hover:border-mind-green transition-all flex flex-col md:flex-row items-center gap-8 text-left group border-b-[16px] border-green-100"
        >
          <div className="bg-mind-green p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <Dices size={64} />
          </div>
          <div className="flex-1">
            <div className="inline-block bg-green-100 text-mind-green px-4 py-1 rounded-full text-base font-bold mb-2">
              Classic Board Fun
            </div>
            <h2 className="text-4xl font-black text-gray-900 font-serif mb-2">
              Snakes &amp; Ladders
            </h2>
            <p className="text-xl text-gray-500 font-medium leading-relaxed">
              Play the timeless board game with your friend Mate on a clear 36-tile board with large dice!
            </p>
          </div>
          <ChevronRight size={50} className="text-gray-300 hidden md:block" />
        </button>
      </div>
    </div>
  );
}