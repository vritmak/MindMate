import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { ArrowLeft, Plus, Clock, Pill, Trash2, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function MedicationManager() {
  const [medName, setMedName] = useState("");
  const [medTime, setMedTime] = useState("09:00");
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load existing medications
  useEffect(() => {
    async function loadMeds() {
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      if (userDoc.exists() && userDoc.data().medications) {
        setMeds(userDoc.data().medications);
      }
      setLoading(false);
    }
    loadMeds();
  }, []);

  const handleAddMed = async (e) => {
    e.preventDefault();
    if (!medName) return;

    const newMed = {
      id: Date.now().toString(),
      name: medName,
      time: medTime,
      lastTakenDate: "" // Keeps track of when it was last checked
    };

    const userRef = doc(db, "users", auth.currentUser.uid);
    await updateDoc(userRef, {
      medications: arrayUnion(newMed)
    });

    setMeds([...meds, newMed]);
    setMedName("");
    alert("Medication added to your schedule!");
  };

  const deleteMed = async (id) => {
    const updatedMeds = meds.filter(m => m.id !== id);
    await updateDoc(doc(db, "users", auth.currentUser.uid), {
      medications: updatedMeds
    });
    setMeds(updatedMeds);
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-6 animate-in fade-in duration-700">
      <button onClick={() => navigate("/")} className="mb-8 flex items-center gap-2 text-mind-blue font-bold text-2xl underline font-serif">
        <ArrowLeft size={32} /> Back Home
      </button>

      <div className="bg-white p-10 md:p-16 rounded-[60px] shadow-2xl border-b-[16px] border-mind-blue">
        <h1 className="text-6xl font-serif font-black text-gray-900 mb-4">Medication Schedule</h1>
        <p className="text-2xl text-gray-500 mb-12">Set a reminder so you never miss a dose.</p>

        {/* ADD FORM */}
        <form onSubmit={handleAddMed} className="bg-blue-50 p-8 rounded-[40px] mb-12 space-y-6 border-2 border-blue-100">
          <div className="flex flex-col gap-2">
            <label className="text-xl font-bold text-gray-700 ml-2">Medicine Name</label>
            <input 
              type="text" 
              placeholder="e.g. Morning Vitamin"
              className="p-6 rounded-3xl text-2xl border-2 border-gray-200 outline-mind-blue shadow-sm"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xl font-bold text-gray-700 ml-2">Time to take</label>
            <input 
              type="time" 
              className="p-6 rounded-3xl text-4xl font-bold border-2 border-gray-200 outline-mind-blue shadow-sm"
              value={medTime}
              onChange={(e) => setMedTime(e.target.value)}
            />
          </div>

          <button type="submit" className="w-full bg-mind-blue text-white py-6 rounded-[30px] text-2xl font-black shadow-lg flex items-center justify-center gap-4 hover:scale-105 transition-all">
            <Plus size={32} /> Save Reminder
          </button>
        </form>

        {/* LIST OF MEDS */}
        <div className="space-y-6">
          <h2 className="text-3xl font-black text-gray-800 border-b-4 border-gray-100 pb-4">My Medications</h2>
          {meds.length === 0 ? (
            <p className="text-2xl text-gray-400 italic">You haven't added any medications yet.</p>
          ) : (
            meds.map(m => (
              <div key={m.id} className="flex items-center justify-between bg-gray-50 p-6 rounded-[30px] border-2 border-gray-100">
                <div className="flex items-center gap-6">
                  <div className="bg-white p-4 rounded-2xl shadow-sm text-mind-blue">
                    <Pill size={32} />
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-gray-800">{m.name}</p>
                    <p className="text-xl text-gray-500 font-bold flex items-center gap-2">
                      <Clock size={18} /> {m.time}
                    </p>
                  </div>
                </div>
                <button onClick={() => deleteMed(m.id)} className="p-4 text-red-400 hover:text-red-600 transition-colors">
                  <Trash2 size={32} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}