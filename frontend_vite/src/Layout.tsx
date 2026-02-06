import { Outlet } from "react-router-dom";

export default function Layout() {
    return (
        <div className="flex flex-col min-h-screen">
            <main className="flex-grow">
                <Outlet />
            </main>

            {/* Footer from original layout */}
            <footer className="bg-gray-800 text-gray-400 text-center py-4 mt-auto">
                &copy; {new Date().getFullYear()} Face Recognition System. All rights reserved.
            </footer>
        </div>
    );
}
