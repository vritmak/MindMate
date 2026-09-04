import { useNavigate } from "react-router-dom";
import { exerciseList } from "../lib/exercises";
import { ArrowLeft, Timer, PlayCircle } from "lucide-react";

export default function ExerciseLibrary() {
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto py-10 px-6 animate-in fade-in duration-700">
      <button onClick={() => navigate("/")} className="mb-8 flex items-center gap-2 text-mind-blue font-bold text-2xl underline">
        <ArrowLeft size={32} /> Back to Dashboard
      </button>

      <h1 className="text-6xl font-black text-gray-900 mb-4 font-serif">Seated Wellness</h1>
      <p className="text-2xl text-gray-500 mb-12">Select a gentle exercise to stay active and healthy.</p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {exerciseList.map((ex) => (
          <div 
            key={ex.id}
            onClick={() => navigate(`/exercise/${ex.id}`)}
            className="bg-white rounded-[40px] shadow-xl overflow-hidden border-4 border-transparent hover:border-mind-green transition-all cursor-pointer group"
          >
            <img src={ex.image} alt={ex.title} className="w-full h-56 object-cover group-hover:scale-105 transition-transform" />
            <div className="p-8">
              <h2 className="text-3xl font-black text-gray-800 mb-3">{ex.title}</h2>
              <div className="flex items-center gap-2 text-mind-green font-bold text-lg mb-4">
                <Timer size={20} /> {ex.duration}
              </div>
              <p className="text-gray-500 text-lg mb-6 line-clamp-2">{ex.description}</p>
              <button className="w-full bg-mind-green text-white py-4 rounded-2xl text-xl font-bold flex items-center justify-center gap-2">
                <PlayCircle /> View Guide
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}