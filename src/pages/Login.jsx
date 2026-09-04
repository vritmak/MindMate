import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/"); // Go home after login
    } catch (err) {
      setError("We couldn't find an account with that email or password.");
    }
  };

  return (
    <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl border-t-8 border-mind-blue">
      <h2 className="text-3xl font-bold text-mind-blue mb-6 text-center">Welcome Back</h2>
      
      {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-center font-bold">{error}</p>}

      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block font-bold mb-2">Email Address</label>
          <input type="email" required className="w-full p-4 border-2 rounded-xl text-lg focus:border-mind-blue outline-none" 
            onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block font-bold mb-2">Password</label>
          <input type="password" required className="w-full p-4 border-2 rounded-xl text-lg focus:border-mind-blue outline-none" 
            onChange={(e) => setPassword(e.target.value)} />
        </div>
        
        <button type="submit" className="w-full bg-mind-blue text-white py-4 rounded-2xl text-xl font-bold shadow-lg hover:bg-opacity-90 transition-all">
          Log In
        </button>
      </form>

      <div className="mt-8 text-center space-y-4">
        <Link to="/forgot-password" size="lg" className="block text-mind-blue font-bold text-lg underline">Forgot Password?</Link>
        <p className="text-gray-600">
          New to MindMate? <Link to="/signup" className="text-mind-blue font-bold underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}