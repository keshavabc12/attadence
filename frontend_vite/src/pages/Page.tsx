

import { Link } from "react-router-dom";
import { School, Camera, LineChart, Users } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/school_bg.png')` }}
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
      <div className="relative z-10 flex-1 flex flex-col justify-center items-center text-center px-4 py-20 pb-32">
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

      {/* Features Section */}
      <section className="relative z-10 w-full py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 drop-shadow-md">Why Choose VidyaSetu?</h2>
            <p className="text-lg text-white/90 max-w-2xl mx-auto drop-shadow-sm">
              Our platform brings modern technology to rural education, making administration effortless so teachers can focus on what matters most—teaching.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
              <div className="w-14 h-14 bg-white/20 text-white rounded-xl flex items-center justify-center mb-6">
                <Camera className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">AI Face Rec Attendance</h3>
              <p className="text-white/80 leading-relaxed">
                Streamline attendance taking with cutting-edge facial recognition. Fast, accurate, and completely touchless.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
              <div className="w-14 h-14 bg-white/20 text-white rounded-xl flex items-center justify-center mb-6">
                <LineChart className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Real-time Analytics</h3>
              <p className="text-white/80 leading-relaxed">
                Monitor student attendance, academic performance, and engagement through intuitive, easy-to-read dashboards.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
              <div className="w-14 h-14 bg-white/20 text-white rounded-xl flex items-center justify-center mb-6">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Dedicated Portals</h3>
              <p className="text-white/80 leading-relaxed">
                Tailored experiences for students, teachers, and administrators. Everyone gets the tools they need to succeed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Strip */}
      <footer className="relative z-10 border-t border-white/10 bg-black/20 backdrop-blur-sm text-white/70 py-6 text-center text-sm">
        <p>© 2026 VidyaSetu. Committed to Rural Education Development.</p>
      </footer>
    </main>
  );
}
