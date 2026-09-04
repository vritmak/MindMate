import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { Pill, CheckCircle2, Clock, X } from "lucide-react";

export default function MedicationAlert({ userMeds }) {
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    if (!userMeds || userMeds.length === 0) return;

    const checkMeds = () => {
      const today = new Date().toLocaleDateString();
      const now = new Date();
      const currentTimeStr = now.getHours().toString().padStart(2, '0') + ":" + 
                             now.getMinutes().toString().padStart(2, '0');

      const dueMed = userMeds.find(m => {
        return m.time <= currentTimeStr && m.lastTakenDate !== today;
      });

      if (dueMed) {
        setActiveAlert(dueMed);
      }
    };

    checkMeds();
    const interval = setInterval(checkMeds, 60000);
    return () => clearInterval(interval);
  }, [userMeds]);

  const markAsTaken = async () => {
    const today = new Date().toLocaleDateString();
    const updatedMeds = userMeds.map(m => 
      m.id === activeAlert.id ? { ...m, lastTakenDate: today } : m
    );

    try {
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        medications: updatedMeds
      });
      setActiveAlert(null);
    } catch (e) {
      console.error(e);
    }
  };

  if (!activeAlert) return null;

  return (
    // Backdrop: Fixed to viewport, forced full width/height, highest z-index
    <div className="fixed inset-0 w-screen h-screen bg-black/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 m-0 overflow-hidden">
      
      {/* --- THE ALERT BOX --- */}
      <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl border-b-[12px] border-red-500 relative animate-in zoom-in duration-300 overflow-hidden">
        
        {/* Close Button */}
        <button 
          onClick={() => setActiveAlert(null)}
          className="absolute top-5 right-5 text-gray-300 hover:text-gray-500 transition-colors"
        >
          <X size={32} />
        </button>

        <div className="p-8 md:p-10 text-center flex flex-col items-center">
          {/* Pulsing Icon */}
          <div className="bg-red-50 w-24 h-24 rounded-full flex items-center justify-center mb-6 text-red-500">
            <Pill size={50} className="animate-bounce" />
          </div>
          
          <div className="space-y-2 mb-6">
              <h2 className="text-4xl font-black text-gray-900 font-serif">Medication Time</h2>
              <p className="text-xl text-gray-500 font-medium">Did you remember to take your</p>
              <p className="text-3xl font-black text-red-600 italic">
                "{activeAlert.name}"
              </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-gray-100 px-5 py-2 rounded-full text-lg font-bold text-gray-500 mb-8">
              <Clock size={20} /> Scheduled for {activeAlert.time}
          </div>

          {/* Action Buttons */}
          <div className="w-full flex flex-col gap-3">
              <button 
                  onClick={markAsTaken}
                  className="w-full bg-mind-green text-white py-6 rounded-[30px] text-3xl font-black shadow-xl flex items-center justify-center gap-4 hover:brightness-110 active:scale-95 transition-all border-b-8 border-green-800"
              >
                  <CheckCircle2 size={36} /> Yes, I have
              </button>
              
              <button 
                  onClick={() => setActiveAlert(null)}
                  className="text-gray-400 font-bold text-xl hover:text-gray-600 pt-2"
              >
                  Ask me again later
              </button>
          </div>
        </div>

      </div>
    </div>
  );
}