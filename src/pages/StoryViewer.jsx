import { useState, useEffect, useRef } from "react";
import { generateStory } from "../lib/groqAi";
import { useAuth } from "../context/AuthContext";
import { Volume2, Square, ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getBestVoice, stopSpeaking } from "../lib/voiceHelper";

export default function StoryViewer() {
  const { currentUser } = useAuth();
  const [story, setStory] = useState(null);
  const [isReading, setIsReading] = useState(false);
  const [currentWordIdx, setCurrentWordIdx] = useState(-1);
  const navigate = useNavigate();

  useEffect(() => {
    generateStory(currentUser.profile).then(setStory);
    return () => stopSpeaking();
  }, [currentUser]);

  const toggleSpeech = () => {
    if (isReading) {
      stopSpeaking();
      setIsReading(false);
      setCurrentWordIdx(-1);
    } else {
      const msg = new SpeechSynthesisUtterance(story.content);
      const lang = currentUser.profile.language === "Hindi" ? "hi-IN" : "en-US";
      
      msg.voice = getBestVoice(lang);
      msg.rate = 0.85; 

      msg.onboundary = (event) => {
        if (event.name === 'word') {
          const textBefore = story.content.substring(0, event.charIndex);
          const wordCount = (textBefore.match(/\S+/g) || []).length;
          setCurrentWordIdx(wordCount);
        }
      };

      msg.onend = () => {
        setIsReading(false);
        setCurrentWordIdx(-1);
      };

      window.speechSynthesis.speak(msg);
      setIsReading(true);
    }
  };

  if (!story) return (
    <div className="h-screen flex flex-col items-center justify-center bg-mind-bg">
      <Loader2 size={80} className="animate-spin text-mind-blue mb-6" />
      <h2 className="text-3xl font-serif italic text-gray-500">Writing your story...</h2>
    </div>
  );

  const allWords = story.content.split(/\s+/);

  return (
    <div className="max-w-5xl mx-auto py-10 px-6">
      <button onClick={() => { stopSpeaking(); navigate("/"); }} className="mb-8 flex items-center gap-2 text-mind-blue font-bold text-2xl underline">
        <ArrowLeft size={32} /> Home
      </button>
      <div className="bg-white p-12 md:p-20 rounded-[60px] shadow-2xl border-b-[16px] border-mind-blue">
        <h1 className="text-6xl font-serif font-black mb-10 leading-tight">{story.title}</h1>
        <button onClick={toggleSpeech} className={`mb-12 flex items-center gap-4 px-12 py-6 rounded-3xl text-3xl font-black shadow-xl text-white ${isReading ? 'bg-red-500' : 'bg-mind-blue'}`}>
            {isReading ? <Square fill="white" size={32} /> : <Volume2 size={32} />} {isReading ? "Stop" : "Listen"}
        </button>
        <div className="text-gray-800 leading-[2] font-serif text-4xl">
          {allWords.map((word, index) => (
            <span key={index} className="inline-block mr-3">
              <span className={`transition-all duration-150 ${index === currentWordIdx ? 'text-mind-blue font-black underline decoration-4 underline-offset-8 scale-110' : 'text-gray-700'}`}>
                {word}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}