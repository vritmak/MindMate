import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { auth } from './lib/firebase';
import { 
  LogOut, 
  BookOpen, 
  Activity, 
  Newspaper, 
  Settings, 
  Sparkles, 
  ChevronRight,
  MessageCircle,
  Pill,
  Gamepad2
} from 'lucide-react';

// Import All Pages
import SignUp from './pages/SignUp';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import ForgotPassword from './pages/ForgotPassword';
import StoryViewer from './pages/StoryViewer';
import ExerciseLibrary from './pages/ExerciseLibrary';
import ExerciseDetail from './pages/ExerciseDetail';
import NewsLibrary from './pages/NewsLibrary';
import NewsDetail from './pages/NewsDetail';
import Companion from './pages/Companion';
import MedicationManager from './pages/MedicationManager';

// Import Games
import GameHub from './pages/GameHub';
import MemoryMatch from './pages/games/MemoryMatch';
import SnakesAndLadders from './pages/games/SnakesAndLadders';

// Import Custom Components
import MedicationAlert from './components/MedicationAlert';
import EmergencyButton from './components/EmergencyButton';

// --- HOME DASHBOARD COMPONENT ---
const Home = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const displayName = currentUser?.profile?.firstName || 
                      currentUser?.profile?.name?.split(' ')[0] || 
                      "friend";

  return (
    <div className="max-w-6xl mx-auto w-full py-10 px-4 space-y-12 animate-in fade-in duration-1000">
      
      {/* 1. TOP PRIORITY: EMERGENCY CALL BUTTON */}
      <EmergencyButton 
        contactName={currentUser?.profile?.emergencyName} 
        contactPhone={currentUser?.profile?.emergencyPhone} 
      />

      {/* 2. AUTOMATIC MEDICATION CHECK */}
      <MedicationAlert userMeds={currentUser?.profile?.medications} />

      {/* 3. WELCOME HEADER */}
      <header className="text-center space-y-4 pt-4">
        <div className="bg-blue-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border-2 border-blue-100">
          <Sparkles size={48} className="text-mind-blue" />
        </div>
        <h1 className="text-6xl md:text-7xl font-black text-mind-blue font-serif tracking-tight leading-tight">
          Hello, {displayName}.
        </h1>
        <p className="text-2xl md:text-3xl text-gray-500 font-medium italic">
          "What shall we explore together today?"
        </p>
      </header>

      {/* --- MAIN ACTION CARDS --- */}
      <div className="grid gap-8 grid-cols-1 md:grid-cols-2">
        
        {/* COMPANION: MATE (Voice Chat) */}
        <button 
          onClick={() => navigate("/companion")}
          className="md:col-span-2 w-full bg-white p-10 rounded-[50px] shadow-2xl border-4 border-transparent hover:border-purple-500 transition-all flex flex-col md:flex-row items-center gap-10 text-left group border-b-[16px] border-purple-100"
        >
          <div className="bg-purple-500 p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <MessageCircle size={70} />
          </div>
          <div className="flex-1">
            <h2 className="text-5xl font-black text-gray-900 mb-2 font-serif">Talking Friend</h2>
            <p className="text-2xl text-gray-500 leading-relaxed font-medium">
              Have a warm, voice-to-voice conversation with Mate, your AI companion.
            </p>
          </div>
          <ChevronRight size={60} className="text-gray-200 hidden md:block" />
        </button>

        {/* MIND GAMES (Card Match + Snakes & Ladders) */}
        <button 
          onClick={() => navigate("/games")}
          className="md:col-span-2 w-full bg-white p-10 rounded-[50px] shadow-2xl border-4 border-transparent hover:border-amber-500 transition-all flex flex-col md:flex-row items-center gap-10 text-left group border-b-[16px] border-amber-100"
        >
          <div className="bg-amber-500 p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <Gamepad2 size={70} />
          </div>
          <div className="flex-1">
            <h2 className="text-5xl font-black text-gray-900 mb-2 font-serif">Mind Games</h2>
            <p className="text-2xl text-gray-500 leading-relaxed font-medium">
              Play Memory Card Match or roll the dice in classic Snakes &amp; Ladders with Mate!
            </p>
          </div>
          <ChevronRight size={60} className="text-gray-200 hidden md:block" />
        </button>

        {/* STORYTELLER */}
        <button 
          onClick={() => navigate("/story")}
          className="w-full bg-white p-10 rounded-[50px] shadow-2xl border-4 border-transparent hover:border-mind-blue transition-all flex flex-col items-center gap-6 text-center group border-b-[16px] border-blue-100"
        >
          <div className="bg-mind-blue p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <BookOpen size={70} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-gray-900 mb-2 font-serif">Tell Me a Story</h2>
            <p className="text-xl text-gray-500 font-medium leading-relaxed">
              Personalized long stories based on your career, era, and hobbies.
            </p>
          </div>
        </button>

        {/* WELLNESS: EXERCISES */}
        <button 
          onClick={() => navigate("/exercises")}
          className="w-full bg-white p-10 rounded-[50px] shadow-2xl border-4 border-transparent hover:border-mind-green transition-all flex flex-col items-center gap-6 text-center group border-b-[16px] border-green-100"
        >
          <div className="bg-mind-green p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <Activity size={70} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-gray-900 mb-2 font-serif">Gentle Movement</h2>
            <p className="text-xl text-gray-500 font-medium leading-relaxed">
              12 seated stretches with large visuals and audio guidance.
            </p>
          </div>
        </button>

        {/* NEWS PORTAL */}
        <button 
          onClick={() => navigate("/news")}
          className="w-full bg-white p-10 rounded-[50px] shadow-xl border-2 border-gray-100 hover:border-orange-500 transition-all flex flex-col items-center gap-6 text-center group border-b-[16px] border-orange-100"
        >
          <div className="bg-orange-500 p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <Newspaper size={70} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-gray-900 mb-2 font-serif">Daily News</h2>
            <p className="text-xl text-gray-500 font-medium leading-relaxed">
              Top stories with distraction-free AI deep dive summaries.
            </p>
          </div>
        </button>

        {/* MEDICATION MANAGER */}
        <button 
          onClick={() => navigate("/medications")}
          className="w-full bg-white p-10 rounded-[50px] shadow-xl border-2 border-gray-100 hover:border-red-400 transition-all flex flex-col items-center gap-6 text-center group border-b-[16px] border-red-100"
        >
          <div className="bg-red-400 p-8 rounded-[35px] text-white group-hover:scale-110 transition-transform shadow-lg">
            <Pill size={70} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-gray-900 mb-2 font-serif">My Medicines</h2>
            <p className="text-xl text-gray-500 font-medium leading-relaxed">
              Organize your schedule and get automatic friendly reminders.
            </p>
          </div>
        </button>

      </div>

      {/* --- DASHBOARD FOOTER (SETTINGS) --- */}
      <footer className="pt-12 flex flex-col items-center gap-8 border-t-2 border-dashed border-gray-200">
        <button 
          onClick={() => navigate("/onboarding")} 
          className="flex items-center gap-3 bg-white px-10 py-5 rounded-[30px] font-black text-gray-600 hover:text-mind-blue border-2 border-gray-100 shadow-md hover:shadow-xl transition-all text-2xl active:scale-95"
        >
          <Settings size={32} />
          Update My Details &amp; Hobbies
        </button>
      </footer>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
function App() {
  const { currentUser, loading } = useAuth();

  const handleSignOut = () => {
    if (window.confirm("Are you sure you want to sign out?")) {
      auth.signOut().then(() => {
        window.localStorage.clear();
        window.location.href = "/login";
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-mind-bg">
        <div className="w-24 h-24 border-8 border-mind-blue border-t-transparent rounded-full animate-spin mb-6 shadow-xl"></div>
        <h2 className="text-4xl font-black text-mind-blue animate-pulse uppercase tracking-widest font-serif italic">MindMate</h2>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-mind-bg font-sans selection:bg-mind-blue selection:text-white">
        
        {/* --- GLOBAL APP HEADER --- */}
        <header className="p-6 bg-white border-b-8 border-mind-blue shadow-lg sticky top-0 z-[100]">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-4xl font-black text-mind-blue tracking-tighter italic font-serif cursor-pointer" onClick={() => window.location.href="/"}>
                MindMate
            </h1>

            {currentUser && (
              <div className="flex items-center gap-4 md:gap-8">
                <div className="hidden sm:flex flex-col items-end border-r-2 border-gray-100 pr-6 text-right leading-none">
                  <span className="text-2xl font-black text-gray-800 uppercase tracking-tighter">
                    {currentUser.profile?.firstName || currentUser.profile?.name || "Friend"}
                  </span>
                  <span className="text-sm font-bold text-mind-green uppercase tracking-widest mt-1">System Secure</span>
                </div>
                
                <button 
                  onClick={handleSignOut}
                  className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-3xl font-black text-xl border-2 border-red-100 hover:bg-red-600 hover:text-white transition-all shadow-sm active:scale-90"
                  title="Sign Out"
                >
                  <LogOut size={28} />
                  <span className="hidden md:block">Log Out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* --- PAGE NAVIGATION --- */}
        <main className="flex-grow flex items-start justify-center overflow-x-hidden">
          <Routes>
            <Route path="/signup" element={!currentUser ? <SignUp /> : <Navigate to="/" />} />
            <Route path="/login" element={!currentUser ? <Login /> : <Navigate to="/" />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {currentUser ? (
              <>
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/" element={currentUser.profile?.setupComplete ? <Home /> : <Navigate to="/onboarding" />} />
                
                {/* Games Hub & Games */}
                <Route path="/games" element={currentUser.profile?.setupComplete ? <GameHub /> : <Navigate to="/onboarding" />} />
                <Route path="/games/memory-match" element={currentUser.profile?.setupComplete ? <MemoryMatch /> : <Navigate to="/onboarding" />} />
                <Route path="/games/snakes-and-ladders" element={currentUser.profile?.setupComplete ? <SnakesAndLadders /> : <Navigate to="/onboarding" />} />

                {/* Other Modules */}
                <Route path="/story" element={currentUser.profile?.setupComplete ? <StoryViewer /> : <Navigate to="/onboarding" />} />
                <Route path="/exercises" element={currentUser.profile?.setupComplete ? <ExerciseLibrary /> : <Navigate to="/onboarding" />} />
                <Route path="/exercise/:id" element={currentUser.profile?.setupComplete ? <ExerciseDetail /> : <Navigate to="/onboarding" />} />
                <Route path="/news" element={currentUser.profile?.setupComplete ? <NewsLibrary /> : <Navigate to="/onboarding" />} />
                <Route path="/news-reader" element={currentUser.profile?.setupComplete ? <NewsDetail /> : <Navigate to="/onboarding" />} />
                <Route path="/companion" element={currentUser.profile?.setupComplete ? <Companion /> : <Navigate to="/onboarding" />} />
                <Route path="/medications" element={currentUser.profile?.setupComplete ? <MedicationManager /> : <Navigate to="/onboarding" />} />
              </>
            ) : (
              <Route path="*" element={<Navigate to="/signup" />} />
            )}
          </Routes>
        </main>

        <footer className="p-12 bg-white border-t-4 border-gray-100 text-center mt-auto">
          <p className="max-w-4xl mx-auto text-xl font-bold text-gray-300 italic font-serif leading-relaxed">
            "Your companion for healthy aging and cognitive wellbeing."
          </p>
        </footer>
      </div>
    </Router>
  );
}

export default App;