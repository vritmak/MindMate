import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../lib/firebase";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Check your email! We sent you a link to reset your password.");
    } catch (err) {
      setMessage("We couldn't find that email address.");
    }
  };

  return (
    <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl">
      <h2 className="text-3xl font-bold text-mind-blue mb-4 text-center">Reset Password</h2>
      <p className="text-gray-600 text-center mb-6">Enter your email and we'll help you get back in.</p>

      {message && <p className="bg-blue-100 text-blue-700 p-4 rounded-xl mb-4 font-bold text-center">{message}</p>}

      <form onSubmit={handleReset} className="space-y-6">
        <input type="email" required placeholder="Email Address" className="w-full p-4 border-2 rounded-xl text-lg outline-mind-blue"
          onChange={(e) => setEmail(e.target.value)} />
        
        <button className="w-full bg-mind-blue text-white py-4 rounded-2xl text-xl font-bold shadow-lg">
          Send Reset Link
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link to="/login" className="text-mind-blue font-bold underline">Back to Login</Link>
      </div>
    </div>
  );
}