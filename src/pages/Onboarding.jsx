import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { User, Heart, Briefcase, MapPin, History, Smile, ArrowLeft } from "lucide-react";

export default function Onboarding() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: "",
    ageRange: "70-80",
    language: "English",
    favoriteGenres: [],
    interests: [],
    hobbies: [],
    storyLength: "Medium (10m)",
    emergencyName: "",
    emergencyPhone: "",
    pastCareer: "",
    homeTown: "",
    favoriteEra: "1960s",
  });

  // --- NEW: Load existing data so the user can update it ---
  useEffect(() => {
    async function loadCurrentData() {
      const user = auth.currentUser;
      if (user) {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists() && docSnap.data().setupComplete) {
          setFormData(docSnap.data());
          setIsEditMode(true);
        }
      }
    }
    loadCurrentData();
  }, []);

  const handleToggle = (item, field) => {
    const current = [...(formData[field] || [])];
    const next = current.includes(item) ? current.filter(i => i !== item) : [...current, item];
    setFormData({ ...formData, [field]: next });
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await setDoc(doc(db, "users", auth.currentUser.uid), { ...formData, setupComplete: true }, { merge: true });
      navigate("/"); 
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl w-full bg-white p-8 md:p-12 rounded-[50px] shadow-2xl my-10 space-y-12 border-t-8 border-mind-blue mx-auto animate-in fade-in duration-500">
      <header className="text-center">
        {isEditMode && <button onClick={() => navigate("/")} className="text-mind-blue font-bold flex items-center gap-2 mb-4"><ArrowLeft size={20}/> Back to Home</button>}
        <h2 className="text-5xl font-black text-mind-blue font-serif italic">
          {isEditMode ? "Update Your Profile" : "Welcome to MindMate"}
        </h2>
      </header>

      <form onSubmit={handleFinish} className="space-y-12">
        
        {/* --- FIRST NAME --- */}
        <section className="space-y-4">
          <p className="text-2xl font-black text-gray-700 flex items-center gap-2"><User /> What should we call you?</p>
          <input type="text" placeholder="Your First Name" className="w-full p-5 rounded-2xl text-2xl border-4 border-gray-100 bg-gray-50 focus:border-mind-blue outline-none"
            value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required />
        </section>

        {/* --- HOBBIES & INTERESTS (Detailed) --- */}
        <section className="space-y-6 bg-blue-50 p-8 rounded-[40px] border-2 border-blue-100">
          <p className="text-2xl font-black text-mind-blue flex items-center gap-2"><Smile /> Hobbies & Interests</p>
          <div className="flex flex-wrap gap-3">
            {["Gardening", "Cooking", "Dancing", "Chess", "Reading", "Bird Watching", "Classic Cars", "Knitting", "Music"].map(item => (
              <button type="button" key={item} onClick={() => handleToggle(item, 'hobbies')}
                className={`px-6 py-3 rounded-full border-2 font-bold text-lg transition-all ${formData.hobbies?.includes(item) ? 'bg-mind-blue text-white shadow-lg' : 'bg-white text-gray-500'}`}>
                {item}
              </button>
            ))}
          </div>
          <input type="text" placeholder="Any other specific hobbies?" className="w-full p-4 rounded-xl border-2 bg-white text-xl"
            onBlur={(e) => e.target.value && handleToggle(e.target.value, 'hobbies')} />
        </section>

        {/* --- LIFE JOURNEY --- */}
        <section className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xl font-bold text-gray-700 mb-2 flex items-center gap-2"><Briefcase size={20}/> Past Career</label>
              <input type="text" placeholder="e.g. Nurse" className="w-full p-4 rounded-xl border-2 bg-gray-50"
                value={formData.pastCareer} onChange={(e) => setFormData({...formData, pastCareer: e.target.value})} />
            </div>
            <div>
              <label className="block text-xl font-bold text-gray-700 mb-2 flex items-center gap-2"><MapPin size={20}/> Hometown</label>
              <input type="text" placeholder="City" className="w-full p-4 rounded-xl border-2 bg-gray-50"
                value={formData.homeTown} onChange={(e) => setFormData({...formData, homeTown: e.target.value})} />
            </div>
          </div>
        </section>

        {/* --- EMERGENCY --- */}
        <section className="bg-red-50 p-8 rounded-[40px] border-2 border-red-100 space-y-4">
          <p className="text-xl font-black text-red-700">Emergency Contact</p>
          <div className="grid md:grid-cols-2 gap-4">
            <input type="text" placeholder="Contact Name" className="w-full p-4 rounded-xl border-2"
                value={formData.emergencyName} onChange={(e) => setFormData({...formData, emergencyName: e.target.value})} required />
            <input type="tel" placeholder="Phone Number" className="w-full p-4 rounded-xl border-2"
                value={formData.emergencyPhone} onChange={(e) => setFormData({...formData, emergencyPhone: e.target.value})} required />
          </div>
        </section>

        <button disabled={loading} className="w-full bg-mind-green text-white py-8 rounded-[35px] text-4xl font-black shadow-xl hover:scale-105 active:scale-95 transition-all border-b-[10px] border-green-800">
          {loading ? "Saving..." : isEditMode ? "Update My Profile" : "Save & Open Dashboard"}
        </button>
      </form>
    </div>
  );
}