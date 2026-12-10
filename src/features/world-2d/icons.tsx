type IconName =
  | "compass"
  | "book"
  | "sound"
  | "mute"
  | "sliders"
  | "portal"
  | "arrow"
  | "close";
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    compass: (
      <>
        <circle cx="12" cy="12" r="8.2" />
        <path d="m15.7 7.3-2.4 6-5 3.4 2.4-6zM12 1v3m0 16v3M1 12h3m16 0h3" />
      </>
    ),
    book: (
      <>
        <path d="M3 5c3-.6 6-.3 9 1.5C15 4.7 18 4.4 21 5v14c-3-.7-6-.4-9 1-3-1.4-6-1.7-9-1zM12 6.5V20" />
      </>
    ),
    sound: (
      <>
        <path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
      </>
    ),
    mute: (
      <>
        <path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6" />
      </>
    ),
    sliders: (
      <>
        <path d="M3 7h8m5 0h5M3 17h3m5 0h10" />
        <circle cx="13.5" cy="7" r="2.5" />
        <circle cx="8.5" cy="17" r="2.5" />
      </>
    ),
    portal: (
      <>
        <path d="M5 20V10a7 7 0 0 1 14 0v10M3 20h18M8 20v-9a4 4 0 0 1 8 0v9" />
        <path d="M12 2v3M4 7l3 1m13-1-3 1" />
      </>
    ),
    arrow: <path d="M5 12h13m-5-5 5 5-5 5" />,
    close: <path d="m6 6 12 12m0-12L6 18" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
