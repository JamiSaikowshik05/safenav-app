"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate payment processing delay
    setTimeout(() => {
      router.push("/checkout-success");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#f7fafc] grid items-center justify-center p-6 text-black">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden">
        <div className="bg-slate-900 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldCheck size={100} />
          </div>
          <h1 className="text-2xl font-bold text-white relative z-10">SafeNav+</h1>
          <p className="text-slate-400 mt-2 text-sm relative z-10">Premium Travel Intelligence</p>
          <div className="mt-8 text-white relative z-10">
            <span className="text-5xl font-bold">$19</span>
            <span className="text-slate-400 text-sm ml-1">/ trip</span>
          </div>
        </div>

        <form onSubmit={handlePayment} className="p-8">
          <h2 className="text-lg font-medium mb-6 flex items-center gap-2">
            <CreditCard size={20} className="text-indigo-500" /> Payment Details
          </h2>

          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <input
                type="email"
                required
                defaultValue="demo@safenav.app"
                className="mt-1 block w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm py-3 px-4 border"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Card Information</span>
              <div className="mt-1 flex border border-slate-200 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-indigo-500">
                <input
                  type="text"
                  required
                  placeholder="0000 0000 0000 0000"
                  className="w-full border-none focus:ring-0 text-sm py-3 px-4 flex-grow placeholder-slate-300"
                  maxLength={19}
                />
              </div>
              <div className="flex border border-t-0 border-slate-200 rounded-b-lg overflow-hidden focus-within:ring-1 focus-within:ring-indigo-500 -mt-1 relative z-10">
                <input
                  type="text"
                  required
                  placeholder="MM / YY"
                  className="w-1/2 border-none focus:ring-0 text-sm py-3 px-4 border-r border-slate-200 placeholder-slate-300"
                  maxLength={5}
                />
                <input
                  type="text"
                  required
                  placeholder="CVC"
                  className="w-1/2 border-none focus:ring-0 text-sm py-3 px-4 placeholder-slate-300"
                  maxLength={4}
                />
              </div>
            </label>
            
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Name on card</span>
              <input
                type="text"
                required
                placeholder="Jane Doe"
                className="mt-1 block w-full rounded-lg border-slate-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm py-3 px-4 border placeholder-slate-300"
              />
            </label>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-8 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex justify-center items-center h-[52px]"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              "Pay $19.00"
            )}
          </button>

          <p className="mt-6 text-center flex justify-center items-center gap-1 text-xs text-slate-400">
            <Lock size={12} /> Payments are secured and encrypted.
          </p>
        </form>
      </div>
    </div>
  );
}
