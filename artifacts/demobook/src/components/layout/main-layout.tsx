import React from "react";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="h-16 flex items-center px-4 border-b">
        <h1 className="font-bold text-primary text-xl">DEMOBOOK</h1>
      </header>
      <main className="flex-1">
        {children}
      </main>
      <footer className="p-8 bg-gray-900 text-white text-center">
        <p>&copy; {new Date().getFullYear()} DEMOBOOK. All rights reserved.</p>
      </footer>
    </div>
  );
}
