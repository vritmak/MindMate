import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Volume2, Square, ExternalLink, Loader2, BookOpenText } from "lucide-react";
import { getBestVoice, stopSpeaking } from "../lib/voiceHelper";
import { useAuth } from "../context/AuthContext";
import { expandNews } from "../lib/groqAi"; // Import the new AI function

export default function NewsDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [isReading, setIsReading] = useState(false);
  const [expandedContent, setExpandedContent] = useState("");
  const [isExpanding, setIsExpanding] = useState(true);
  
  const article = location.state?.article;

  useEffect(() => {
    async function getMoreDetails() {
      if (!article) return;
      // Use AI to create a longer, more detailed version of the news
      const detail = await expandNews(article, currentUser?.profile);
      setExpandedContent(detail);
      setIsExpanding(false);
    }
    
    getMoreDetails();
    return () => stopSpeaking();
  }, [article, currentUser]);

  if (!article) return <div className="p-20 text-center font-bold text-2xl">Article not found.</div>;

  const toggleReadAloud = () => {
    if (isReading) {
      stopSpeaking();
      setIsReading(false);
    } else {
      // We now read the AI's detailed explanation instead of the short snippet
      const text = `${article.title}. ${expandedContent}`;
      const utterance = new SpeechSynthesisUtterance(text);
      const lang = currentUser?.profile?.language === "Hindi" ? "hi-IN" : "en-US";
      
      utterance.voice = getBestVoice(lang);
      utterance.rate = 0.88; 
      utterance.onend = () => setIsReading(false);
      
      window.speechSynthesis.speak(utterance);
      setIsReading(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-6 animate-in slide-in-from-right duration-500">
      <button 
        onClick={() => { stopSpeaking(); navigate("/news"); }} 
        className="mb-8 flex items-center gap-2 text-mind-blue font-bold text-2xl underline underline-offset-8"
      >
        <ArrowLeft size={32} /> Back to News
      </button>

      <div className="bg-white rounded-[50px] shadow-2xl overflow-hidden border-b-[16px] border-mind-blue">
        <img src={article.image} className="w-full h-96 object-cover border-b-2 border-gray-100" alt="" />
        
        <div className="p-10 md:p-16 space-y-8">
          <div className="flex justify-between items-start gap-4">
            <h1 className="text-5xl font-black text-gray-900 font-serif leading-tight">{article.title}</h1>
            <button 
              onClick={toggleReadAloud}
              disabled={isExpanding}
              className={`p-5 rounded-3xl shadow-xl transition-all active:scale-90 border-b-4 flex-shrink-0 ${
                isReading ? 'bg-red-500 border-red-800 text-white' : 'bg-mind-blue border-blue-900 text-white disabled:opacity-50'
              }`}
            >
              {isReading ? <Square size={36} fill="white" /> : <Volume2 size={36} />}
            </button>
          </div>

          <div className="flex items-center gap-4 text-gray-400 font-bold text-xl pb-4 border-b border-gray-100">
            <span>{article.source.name}</span>
            <span>•</span>
            <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
          </div>

          {/* --- THE DETAILED AI ANALYSIS SECTION --- */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 text-mind-blue">
                <BookOpenText size={32} />
                <h2 className="text-3xl font-black font-serif uppercase tracking-widest">MindMate Deep Dive</h2>
            </div>

            {isExpanding ? (
                <div className="bg-gray-50 p-10 rounded-[40px] flex flex-col items-center justify-center gap-4 border-2 border-dashed border-gray-200">
                    <Loader2 size={48} className="animate-spin text-mind-blue" />
                    <p className="text-2xl font-bold text-gray-500 italic">Mate is researching the details for you...</p>
                </div>
            ) : (
                <div className="text-3xl text-gray-800 leading-[1.8] font-medium space-y-8 animate-in fade-in duration-1000">
                    {/* Display the AI-generated detailed story */}
                    {expandedContent.split('\n\n').map((para, i) => (
                        <p key={i}>{para}</p>
                    ))}
                </div>
            )}
          </div>

          <div className="pt-12 border-t-2 border-gray-100 mt-10">
            <p className="text-xl text-gray-400 font-bold mb-6 italic text-center">
                Want to read the original source?
            </p>
            <a 
              href={article.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-4 w-full bg-gray-100 text-gray-600 py-6 rounded-[30px] text-2xl font-black border-2 border-gray-200 hover:bg-gray-200 transition-all"
            >
              Visit {article.source.name} <ExternalLink size={28} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}