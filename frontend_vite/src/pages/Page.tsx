

import { Link } from "react-router-dom";
import { School } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/rural-school-bg.png')" }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 w-full p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 text-white">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
              <School className="w-8 h-8" />
            </div>
            <span className="text-2xl font-bold tracking-wide">VidyaSetu</span>
          </div>

          <div className="flex gap-4">
            <Link
              to="/signin"
              className="px-6 py-2.5 text-white font-medium hover:bg-white/10 rounded-xl transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg transition-all transform hover:scale-105"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center items-center text-center px-4">
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in-up">
          <span className="inline-block py-1 px-3 rounded-full bg-orange-100 text-orange-800 text-sm font-semibold mb-4">
            Empowering Rural Education
          </span>
          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight drop-shadow-lg">
            Bridging the Gap <br />
            <span className="text-orange-400">Building Futures</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-100 max-w-2xl mx-auto leading-relaxed drop-shadow-md">
            Smart attendance and management solutions tailored for rural schools, ensuring every student counts.
          </p>


        </div>
      </div>

      {/* Footer Strip */}
      <footer className="relative z-10 border-t border-white/10 bg-black/20 backdrop-blur-sm text-white/70 py-6 text-center text-sm">
        <p>© 2024 VidyaSetu. Committed to Rural Education Development.</p>
      </footer>
    </main>
  );
}
