const PATHS = {
  snowflake: "M12 2v20M4 7l16 10M20 7 4 17M9 3l3 3 3-3M9 21l3-3 3 3",
  flame: "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2.500-5 .3 2 1.500 3 2.500 3 1.500-2 .5-6 1-9Z",
  unit: "M3 5h18v14H3zM3 9h18M7 19v2M17 19v2M7 13h10M7 16h10",
  wrench: "M14.500 6.500a4 4 0 0 1 5-3l-2.500 3 1 2 2 .5 2-2.500a4 4 0 0 1-5.500 4.500L8 19.500a2.100 2.100 0 0 1-3-3L14.500 7Z",
  duct: "M3 6h9a5 5 0 0 1 5 5v9M3 13h6a1 1 0 0 1 1 1v6M3 4v11M8 20h11",
  leaf: "M5 19c0-9 5-14 15-14 0 10-5 14-12 14M5 21c1-5 4-8 9-10",
  check: "m5 12.500 4.500 4.500L19 7.500",
};

export default function Icon({ name, className = "size-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* pathLength lets CSS draw any of these paths without knowing its real length. */}
      <path d={PATHS[name]} pathLength="100" />
    </svg>
  );
}
