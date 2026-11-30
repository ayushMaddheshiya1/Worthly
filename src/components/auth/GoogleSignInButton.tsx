"use client";
;



import Link from "next/link";

export default function GoogleSignInButton() {
  return (
    <Link
      href="/api/auth/signin/google?callbackUrl=/admin"
      className="flex items-center justify-center gap-2 rounded-md bg-white px-4 py-2 text-sm shadow-sm border border-gray-300 hover:bg-gray-50"
    >
      <svg
        className="h-5 w-5"
        viewBox="0 0 533.5 544.3"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M533.5 278.4c0-17.5-1.6-35-4.6-51.8H272v98.1h146.9c-6.4 34.4-25.6 63.5-54.6 83v68.7h88.4c51.7-47.6 81.8-117.8 81.8-198z"
          fill="#4285F4"
        />
        <path
          d="M272 544.3c73.8 0 135.7-24.5 180.9-66.6l-88.4-68.7c-24.5 16.5-55.9 26.2-92.5 26.2-71 0-131.2-47.9-152.7-112.2H29.7v70.5c45.2 89.8 138.4 150.8 242.3 150.8z"
          fill="#34A853"
        />
        <path
          d="M119.3 323.5c-10.4-30.9-10.4-64.2 0-95.1V158h-89.6C-20.2 225.2-20.2 329 29.7 396.2l89.6-72.7z"
          fill="#FBBC04"
        />
        <path
          d="M272 107.7c39.9-.6 78.3 14.6 107.5 42.5l80.4-80.4C425.5 23.9 350.6-1.9 272 0 168 0 74.9 61 29.7 158l89.6 70.5C140.8 155.8 201 107.9 272 107.7z"
          fill="#EA4335"
        />
      </svg>
      <span>Sign in with Google</span>
    </Link>
  );
}
