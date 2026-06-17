"use client"
import Link from "next/link";
import { useSession} from "next-auth/react";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { SunIcon, MoonIcon, UserCircleIcon } from "@heroicons/react/24/solid";
import UserSettingsModal from "./UserSettingsModal";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.373 0 12c0 5.303 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.09-.745.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.235-3.22-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.3 1.23A11.51 11.51 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.29-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.233 1.91 1.233 3.22 0 4.61-2.804 5.625-5.475 5.92.43.372.823 1.102.823 2.222 0 1.606-.015 2.898-.015 3.293 0 .322.216.694.825.576C20.565 21.796 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}
export default function Header() {
const { data: session } = useSession();
const {theme, setTheme} = useTheme()
const [mounted, setMounted] = useState(false)
const [showModal, setShowModal] = useState(false);



useEffect(() => setMounted(true), [])

return (
<header className="flex justify-between items-center mb-6">
  <div className="flex items-center space-x-4">
    <h1 className="text-5xl p-4 font-bold">
      Clean
      <br />
      <span className="block my-2 border-t-2 border-current w-full"></span>
      Feed
    </h1>
  </div>
  <div className="flex items-center space-x-4">
    <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
      {mounted ? (
        theme === "dark" ? (
          <SunIcon className="w-6 h-6 text-yellow-400" />
        ) : (
          <MoonIcon className="w-6 h-6 text-gray-800" />
        )
      ) : (
        "Toggle Mode"
      )}
    </button>
    <Link
      href="https://github.com/Willhargrave/News-Reader"
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 px-4 py-2 border rounded hover:bg-gray-100 text-[var(--foreground)]"
    >
      <GitHubIcon className="w-4 h-4" />
      Source
    </Link>
    {!session ? (
      <div className="flex space-x-4">
        <Link
          href="/login"
          className="px-4 py-2 border border-gray-500 text-sm rounded hover:bg-gray-100"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="px-4 py-2 border border-gray-500 text-sm rounded hover:bg-gray-100"
        >
          Register
        </Link>
      </div>
    ) : (
      <button
        onClick={() => setShowModal(true)}
        className="focus:outline-none"
        aria-label="User Options"
      >
        <UserCircleIcon className="w-8 h-8 text-gray-700 dark:text-gray-200 hover:text-gray-400" />
      </button>
    )}
  </div>
  {showModal && (
    <UserSettingsModal isOpen={showModal} onClose={() => setShowModal(false)} />
  )}
</header>

);
}