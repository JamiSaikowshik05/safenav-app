"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, ArrowRight } from "lucide-react";

export default function CheckoutSuccessPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (countdown <= 0) {
      router.push("/dashboard");
    }
  }, [countdown, router]);

  return (
    <div className="min-h-screen bg-[#f7fafc] grid items-center justify-center p-6 text-black">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-10 text-center">
        <div className="flex justify-center mb-6">
          <CheckCircle size={80} className="text-emerald-500" strokeWidth={1.5} />
        </div>
        
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Payment Successful</h1>
        <p className="text-slate-500 mb-8 leading-relaxed">
          Your SafeNav+ premium trip tier is now active. Your receipt has been sent to your email.
        </p>
        
        <div className="bg-slate-50 rounded-xl p-4 mb-8 text-sm text-slate-600 border border-slate-100">
          Redirecting to your enhanced dashboard in <span className="font-bold text-indigo-600">{countdown}</span> seconds...
        </div>

        <button 
          onClick={() => router.push("/dashboard")}
          className="flex items-center justify-center w-full gap-2 text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
        >
          Return to Dashboard <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
