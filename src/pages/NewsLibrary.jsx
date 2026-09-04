import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchNews } from "../lib/newsApi";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Newspaper, HeartPulse, Globe, Cpu, Loader2 } from "lucide-react";

const categories = [
  { id: 'general', name: 'World', icon: Globe, color: 'bg-blue-600' },
  { id: 'health', name: 'Health', icon: HeartPulse, color: 'bg-red-500' },
  { id: 'technology', name: 'Tech', icon: Cpu, color: 'bg-mind-green' },
];

export default function NewsLibrary() {
  const { currentUser } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('general');
  const navigate = useNavigate();

  useEffect(() => {
    loadNews();
  }, [activeCat]);

  const loadNews = async () => {
    setLoading(true);
    const lang = currentUser?.profile?.language === "Hindi" ? "hi" : "en";
    const data = await fetchNews(activeCat, lang);
    setArticles(data);
    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-6 animate-in fade-in duration-700">
      <button onClick={() => navigate("/")} className="mb-8 flex items-center gap-2 text-mind-blue font-bold text-2xl underline">
        <ArrowLeft size={32} /> Back to Dashboard
      </button>

      <h1 className="text-6xl font-black text-gray-900 mb-4 font-serif">Daily News</h1>
      
      {/* Category Tabs */}
      <div className="flex gap-4 mb-12 overflow-x-auto pb-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCat(cat.id)}
            className={`flex items-center gap-3 px-8 py-4 rounded-3xl text-2xl font-bold transition-all shadow-md ${
              activeCat === cat.id ? `${cat.color} text-white scale-105` : 'bg-white text-gray-500 border-2 border-gray-100'
            }`}
          >
            <cat.icon size={28} /> {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center py-20">
          <Loader2 size={60} className="animate-spin text-mind-blue mb-4" />
          <p className="text-2xl font-bold text-gray-400">Fetching latest stories...</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-10">
          {articles.map((art, index) => (
            <div 
              key={index}
              onClick={() => navigate("/news-reader", { state: { article: art } })}
              className="bg-white rounded-[40px] shadow-xl overflow-hidden border-4 border-transparent hover:border-mind-blue transition-all cursor-pointer group flex flex-col"
            >
              <img src={art.image} alt="" className="w-full h-64 object-cover" />
              <div className="p-8 flex flex-col flex-grow">
                <p className="text-mind-blue font-bold mb-2 uppercase tracking-widest text-sm">{art.source.name}</p>
                <h2 className="text-3xl font-black text-gray-800 mb-4 leading-tight line-clamp-3 group-hover:underline">{art.title}</h2>
                <p className="text-xl text-gray-500 line-clamp-2 mb-6">{art.description}</p>
                <button className="mt-auto w-full bg-gray-100 text-mind-blue py-4 rounded-2xl text-xl font-bold group-hover:bg-mind-blue group-hover:text-white transition-colors">
                  Read Full Story
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}