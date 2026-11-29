export function InstagramIcon({ className }: { className?: string }) {
  // Rounded-square ring, lens ring and flash dot; evenodd cuts out the holes.
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path
        fillRule="evenodd"
        d="M6.5 0h11A6.5 6.5 0 0 1 24 6.5v11a6.5 6.5 0 0 1-6.5 6.5h-11A6.5 6.5 0 0 1 0 17.5v-11A6.5 6.5 0 0 1 6.5 0Zm0 2.16a4.34 4.34 0 0 0-4.34 4.34v11a4.34 4.34 0 0 0 4.34 4.34h11a4.34 4.34 0 0 0 4.34-4.34v-11a4.34 4.34 0 0 0-4.34-4.34h-11ZM12 5.84a6.16 6.16 0 1 1 0 12.32 6.16 6.16 0 0 1 0-12.32ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm6.41-3.85a1.44 1.44 0 1 1 0 2.88 1.44 1.44 0 0 1 0-2.88Z"
      />
    </svg>
  );
}
