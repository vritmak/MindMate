import { useState, useEffect, useRef } from "react";
import { chatWithAI, transcribeAudio } from "../lib/groqAi";
import { useAuth } from "../context/AuthContext";
import { db } from "../lib/firebase"; 
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from "firebase/firestore"; 
import { Mic, Square, ArrowLeft, Loader2, Sparkles, Send, Volume2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getBestVoice, stopSpeaking } from "../lib/voiceHelper";

export default function Companion() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // States
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [typedMessage, setTypedMessage] = useState("");
  const [aiResponse, setAiResponse] = useState("Connecting...");
  const [history, setHistory] = useState([]);
  
  // Refs for audio handling
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const synthesisRef = useRef(window.speechSynthesis);

  // --- 1. VOICE OUTPUT ---
  const speakResponse = (text) => {
    stopSpeaking(); 
    const utterance = new SpeechSynthesisUtterance(text);
    const lang = currentUser?.profile?.language === "Hindi" ? "hi-IN" : "en-US";
    utterance.voice = getBestVoice(lang);
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  };

  // --- 2. INITIAL LOAD ---
  useEffect(() => {
    async function loadHistory() {
      const userName = currentUser?.profile?.firstName || currentUser?.profile?.name || "friend";
      try {
        const messagesRef = collection(db, "users", currentUser.uid, "chat_messages");
        const q = query(messagesRef, orderBy("timestamp", "asc"), limit(10));
        const snap = await getDocs(q);
        const loaded = [];
        snap.forEach(doc => loaded.push({ role: doc.data().role, content: doc.data().content }));
        
        setHistory(loaded);
        const msg = loaded.length > 0 
            ? `Welcome back, ${userName}. I'm ready to listen.` 
            : `Hello ${userName}, I'm Mate. Tap the button and let's talk!`;
        
        setAiResponse(msg);
        setTimeout(() => speakResponse(msg), 600);
      } catch (e) {
        setAiResponse("Ready to chat!");
      }
    }
    loadHistory();
    return () => stopSpeaking();
  }, [currentUser]);

  // --- 3. RECORDING LOGIC ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        // Release the mic immediately so it can be used again later
        stream.getTracks().forEach(track => track.stop());
        handleVoiceSubmit(audioBlob);
      };

      recorder.start();
      setIsRecording(true); // Button turns Red
    } catch (err) {
      alert("Microphone access is required to talk to Mate.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false); // Button turns back to Blue immediately
    }
  };

  // --- 4. PROCESSING LOGIC ---
  const handleVoiceSubmit = async (blob) => {
    setIsThinking(true);
    setAiResponse("Mate is listening...");
    try {
      const userText = await transcribeAudio(blob);
      if (userText && userText.trim().length > 1) {
        processUserMessage(userText);
      } else {
        setAiResponse("I didn't hear anything. Try again?");
        setIsThinking(false);
      }
    } catch (err) {
        setAiResponse("I'm having trouble with my ears. Try typing?");
        setIsThinking(false);
    }
  };

  const processUserMessage = async (text) => {
    setIsThinking(true);
    const userMsg = { role: "user", content: text };
    try {
      // Save to Firebase
      await addDoc(collection(db, "users", currentUser.uid, "chat_messages"), { 
        ...userMsg, 
        timestamp: serverTimestamp() 
      });

      // Get Response from Groq
      const response = await chatWithAI(text, currentUser.profile, history);
      const aiMsg = { role: "assistant", content: response };
      
      // Save Response to Firebase
      await addDoc(collection(db, "users", currentUser.uid, "chat_messages"), { 
        ...aiMsg, 
        timestamp: serverTimestamp() 
      });

      setAiResponse(response);
      setHistory(prev => [...prev, userMsg, aiMsg].slice(-10));
      speakResponse(response);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-6 animate-in fade-in duration-700">
      <button onClick={() => navigate("/")} className="mb-8 flex items-center gap-2 text-mind-blue font-bold text-2xl underline">
        <ArrowLeft size={32} /> Back Home
      </button>

      <div className="bg-white p-8 md:p-12 rounded-[60px] shadow-2xl border-b-[16px] border-mind-blue flex flex-col items-center">
        
        {/* Animated Mate Icon */}
        <div className={`p-12 rounded-full mb-10 transition-all duration-500 ${isRecording ? 'bg-red-100 scale-110' : 'bg-blue-50'}`}>
            <Sparkles size={80} className={isRecording ? 'text-red-500 animate-pulse' : 'text-mind-blue'} />
        </div>

        {/* Response Box */}
        <div className="w-full bg-gray-50 p-10 rounded-[40px] border-2 border-gray-100 mb-8 min-h-[220px] flex items-center justify-center text-center relative shadow-inner">
            {isThinking ? (
                <div className="flex flex-col items-center gap-4">
                    <Loader2 size={40} className="animate-spin text-mind-blue" />
                    <p className="text-xl font-bold text-gray-400 uppercase tracking-widest font-sans">Mate is thinking...</p>
                </div>
            ) : (
                <div className="w-full">
                    <p className="text-4xl font-serif font-black leading-tight text-gray-800 italic">
                        "{aiResponse}"
                    </p>
                    <button onClick={() => speakResponse(aiResponse)} className="mt-6 p-3 rounded-full bg-white shadow-sm border text-gray-400 hover:text-mind-blue active:scale-90">
                        <Volume2 size={24} />
                    </button>
                </div>
            )}
        </div>

        {/* THE TALK BUTTON - Toggles between Blue and Red correctly */}
        <button 
            onClick={isRecording ? stopRecording : startRecording} 
            disabled={isThinking}
            className={`w-full py-10 rounded-[40px] text-4xl font-black shadow-xl transition-all flex items-center justify-center gap-6 text-white mb-10 active:scale-95 ${isRecording ? 'bg-red-600' : 'bg-mind-blue'}`}
        >
          {isRecording ? <><Square size={44} fill="white" /> Stop & Send</> : <><Mic size={44} /> Tap to Talk</>}
        </button>

        {/* Typing Alternative */}
        <form onSubmit={(e) => { e.preventDefault(); processUserMessage(typedMessage); setTypedMessage(""); }} className="w-full flex gap-3 bg-gray-100 p-4 rounded-3xl border-2 border-gray-200">
            <input 
                type="text" 
                placeholder="Or type here..." 
                className="flex-1 bg-transparent p-4 text-2xl outline-none" 
                value={typedMessage} 
                onChange={(e) => setTypedMessage(e.target.value)} 
            />
            <button type="submit" className="bg-mind-green text-white p-5 rounded-2xl shadow-lg active:scale-90">
                <Send size={32} />
            </button>
        </form>
      </div>
    </div>
  );
}