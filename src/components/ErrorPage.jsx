import { AlertTriangle, RefreshCw } from "lucide-react";
export default function ErrorPage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[#07070c] text-[#f0ede8] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-[#e8a020]/[0.02] blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] rounded-full bg-[#e8a020]/[0.01] blur-[60px] pointer-events-none" />

      <div className="max-w-md w-full text-center space-y-6 relative z-10">
        <div className="inline-flex p-4 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 mb-2 animate-bounce">
          <AlertTriangle className="w-10 h-10" />
        </div>
        <h1 className="font-['Barlow_Condensed'] text-3xl sm:text-4xl font-black uppercase text-[#f0ede8] tracking-wide">
          Service Temporarily Unavailable
        </h1>
        <p className="text-sm text-[#8a8aa0] leading-relaxed">
          We are unable to connect to the database. Please check your network connection or try again shortly.
        </p>

        <button
          onClick={handleRetry}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#e8a020]/10 hover:bg-[#e8a020]/15 border border-[#e8a020]/20 text-[#e8a020] text-xs font-bold rounded-xl cursor-pointer transition-all uppercase tracking-wider"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry Connection
        </button>
      </div>
    </div>
  );
}