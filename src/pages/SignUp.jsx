import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Lock } from "lucide-react";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Create User in Auth
      const res = await createUserWithEmailAndPassword(auth, email, password);
      
      // 2. Create User Document in Firestore
      // We set setupComplete to false so the App knows to show Onboarding next
      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid,
        name: name,
        email: email,
        setupComplete: false, 
        createdAt: new Date()
      });

      navigate("/onboarding");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white p-10 rounded-[40px] shadow-2xl border-t-[12px] border-mind-blue">
      <h2 className="text-4xl font-black text-mind-blue text-center mb-8">Join MindMate</h2>
      <form onSubmit={handleSignUp} className="space-y-6">
        <div>
          <label className="block font-bold mb-2 text-lg flex items-center gap-2"><User size={20}/> Name</label>
          <input type="text" required className="w-full p-5 border-2 rounded-2xl text-xl outline-mind-blue bg-gray-50" 
            placeholder="Your Name" onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="block font-bold mb-2 text-lg flex items-center gap-2"><Mail size={20}/> Email</label>
          <input type="email" required className="w-full p-5 border-2 rounded-2xl text-xl outline-mind-blue bg-gray-50" 
            placeholder="Email Address" onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block font-bold mb-2 text-lg flex items-center gap-2"><Lock size={20}/> Password</label>
          <input type="password" required className="w-full p-5 border-2 rounded-2xl text-xl outline-mind-blue bg-gray-50" 
            placeholder="At least 6 characters" onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button disabled={loading} className="w-full bg-mind-blue text-white py-6 rounded-2xl text-2xl font-bold shadow-lg active:scale-95 transition-all">
          {loading ? "Creating Account..." : "Start Journey"}
        </button>
      </form>
      <p className="mt-6 text-center text-xl">
        Already have an account? <Link to="/login" className="text-mind-blue font-bold underline">Log In</Link>
      </p>
    </div>
  );
}