import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { exerciseList } from "../lib/exercises";
import { ArrowLeft, CheckCircle2, Volume2, Square, Play, ExternalLink } from "lucide-react";
import { getBestVoice, stopSpeaking } from "../lib/voiceHelper";

export default function ExerciseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthesisRef = useRef(window.speechSynthesis);
  
  const exercise = exerciseList.find(ex => ex.id === id);

  // Stop speaking when leaving the page
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Helper to extract ID and return safe Embed URL
  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}?modestbranding=1&rel=0` : null;
  };

  const handleReadAloud = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const textToSpeak = `${exercise.title}. ${exercise.description}. ${exercise.steps.join(". ")}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.voice = getBestVoice("en-US");
    utterance.rate = 0.85;
    utterance.onend = () => setIsSpeaking(false);
    synthesisRef.current.speak(utterance);
    setIsSpeaking(true);
  };

  if (!exercise) return <div className="p-20 text-center font-bold">Exercise not found.</div>;

  const embedUrl = getYouTubeEmbedUrl(exercise.videoUrl);

  return (
    <div className="max-w-7xl mx-auto py-10 px-6 animate-in zoom-in duration-500">
      {/* Top Navigation */}
      <button 
        onClick={() => { stopSpeaking(); navigate("/exercises"); }} 
        className="mb-8 flex items-center gap-2 text-mind-blue font-bold text-2xl hover:opacity-70 underline underline-offset-8 decoration-2"
      >
        <ArrowLeft size={32} /> Back to Library
      </button>

      <div className="bg-white rounded-[60px] shadow-2xl overflow-hidden border-b-[16px] border-mind-green">
        <div className="grid lg:grid-cols-2">
          
          {/* --- LEFT SIDE: MEDIA PANEL --- */}
          <div className="p-6 md:p-10 bg-gray-50 flex flex-col items-center justify-center border-r-2 border-gray-100">
            
            {/* Standard Aspect Box for consistency */}
            <div className="w-full aspect-video flex items-center justify-center rounded-[40px] bg-white shadow-inner border-2 border-gray-100 overflow-hidden relative">
              
              {embedUrl ? (
                /* YOUTUBE: Standard working format */
                <iframe
                  width="100%"
                  height="100%"
                  src={embedUrl}
                  title="Exercise Video"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                /* STATIC IMAGE: Enlarged to fill the frame better */
                <img 
                  src={exercise.image} 
                  alt={exercise.title} 
                  className="max-w-full max-h-full object-contain p-2 scale-110"
                  onError={(e) => { e.target.src = "/exercises/neck-tilts.png"; }}
                />
              )}
            </div>

            {/* Video Credit line */}
            {exercise.videoUrl && (
              <div className="mt-6 text-center">
                <p className="text-gray-500 font-bold text-lg flex items-center justify-center gap-2">
                  <Play size={18} className="text-red-600" /> Video: <span className="text-gray-800">{exercise.sourceName || "YouTube"}</span>
                </p>
              </div>
            )}
          </div>

          {/* --- RIGHT SIDE: INSTRUCTIONS --- */}
          <div className="p-10 md:p-16 flex flex-col justify-between">
            <div className="space-y-8">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h1 className="text-5xl font-black text-gray-900 font-serif leading-tight">
                      {exercise.title}
                  </h1>
                  <p className="text-2xl text-mind-green font-bold italic mt-2">
                      {exercise.description}
                  </p>
                </div>
                
                <button 
                  onClick={handleReadAloud}
                  className={`p-5 rounded-3xl shadow-xl transition-all active:scale-90 border-b-4 flex-shrink-0 ${
                    isSpeaking ? 'bg-red-500 border-red-800 text-white' : 'bg-mind-blue border-blue-900 text-white'
                  }`}
                >
                  {isSpeaking ? <Square size={36} fill="white" /> : <Volume2 size={36} />}
                </button>
              </div>

              {/* Steps with clear large text */}
              <div className="space-y-5">
                {exercise.steps.map((step, index) => (
                  <div key={index} className="flex items-start gap-6 bg-gray-50 p-6 rounded-3xl border-2 border-gray-100 shadow-sm">
                    <div className="bg-mind-green text-white w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 font-black text-2xl shadow-md">
                      {index + 1}
                    </div>
                    <p className="text-2xl text-gray-700 font-medium leading-relaxed">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* --- THE NEW 3D FINISHED BUTTON --- */}
            <div className="mt-12">
              <button 
                onClick={() => { stopSpeaking(); navigate("/exercises"); }}
                className="w-full group relative active:translate-y-2 active:translate-x-1"
              >
                {/* Dark Shadow layer */}
                <span className="absolute inset-0 w-full h-full transition duration-200 transform translate-x-2 translate-y-2 bg-green-900 rounded-[35px]"></span>
                {/* Main Green layer */}
                <span className="relative flex items-center justify-center gap-4 py-8 text-4xl font-black text-white bg-mind-green border-4 border-green-900 rounded-[35px] hover:bg-green-600 transition-colors">
                  <CheckCircle2 size={44} className="animate-pulse" />
                  DONE FOR NOW
                </span>
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}