import { CameraOff, Home } from "lucide-react";
import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#07070c] text-[#f0ede8] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-[#e8a020]/[0.02] blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/3 w-[250px] h-[250px] rounded-full bg-[#e8a020]/[0.01] blur-[60px] pointer-events-none" />

      <div className="max-w-md w-full text-center space-y-6 relative z-10">
        <div className="inline-flex p-4 rounded-full bg-[#e8a020]/10 border border-[#e8a020]/20 text-[#e8a020] mb-2">
          <CameraOff className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <h1 className="font-['Barlow_Condensed'] text-7xl font-black text-[#e8a020] tracking-wider leading-none">
            404
          </h1>
          <h2 className="font-['Barlow_Condensed'] text-2xl font-bold uppercase text-[#f0ede8] tracking-wide">
            Page Not Found
          </h2>
        </div>

        <p className="text-sm text-[#8a8aa0] leading-relaxed">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>

        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#e8a020]/10 hover:bg-[#e8a020]/15 border border-[#e8a020]/20 text-[#e8a020] text-xs font-bold rounded-xl cursor-pointer transition-all uppercase tracking-wider"
          >
            <Home className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
