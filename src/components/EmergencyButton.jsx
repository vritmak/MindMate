import { PhoneCall } from "lucide-react";

export default function EmergencyButton({ contactName, contactPhone }) {
  const handleCall = () => {
    if (!contactPhone) {
      alert("No emergency number saved. Please update your profile.");
      return;
    }
    
    // This triggers the phone's native dialer immediately.
    // The browser will show a small system popup to confirm.
    window.location.href = `tel:${contactPhone}`;
  };

  if (!contactPhone) return null;

  return (
    <div className="w-full flex justify-center mb-6">
      <button 
        onClick={handleCall}
        className="flex items-center gap-3 bg-red-600 text-white px-8 py-4 rounded-full shadow-lg hover:bg-red-700 active:scale-95 transition-all animate-pulse"
      >
        <div className="bg-white/20 p-2 rounded-full">
          <PhoneCall size={24} fill="white" />
        </div>
        <span className="text-xl font-black uppercase tracking-tight">
          Call {contactName || "Emergency"}
        </span>
      </button>
    </div>
  );
}