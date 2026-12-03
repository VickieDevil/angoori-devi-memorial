const P: Record<string, JSX.Element> = {
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </>
  ),
  phone: <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" />,
  whatsapp: (
    <>
      <path d="M4.5 19.5l1.2-3.9A8 8 0 1 1 8.6 18.4z" />
      <path d="M9.2 8.6c.3-.6.6-.6 1-.6l.5 1.3-.6.9c.5 1.1 1.4 2 2.5 2.5l.9-.6 1.3.5c0 .4 0 .7-.6 1-1.8 1-5.4-2.4-5-5z" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  photos: (
    <>
      <rect x="3.5" y="5.5" width="14" height="12" rx="1.5" />
      <path d="M7 5.5V4h13.5v11H17.5M3.5 15l4-4 3.5 3.5 2-2 4.5 4.5" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" />
    </>
  ),
  soundOn: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  soundOff: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </>
  ),
  pause: <path d="M8.5 5.5v13M15.5 5.5v13" />,
  play: <path d="M8 5.5l11 6.5-11 6.5z" />,
  replay: (
    <>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4" />
      <path d="M4.5 4.5v4h4" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  left: <path d="M14.5 5.5L8 12l6.5 6.5" />,
  right: <path d="M9.5 5.5L16 12l-6.5 6.5" />,
  expand: <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />,
  skip: <path d="M5 5.5l8 6.5-8 6.5zM15.5 5.5v13" />,
  diya: (
    <>
      <path d="M3.5 13c1.5 4 5 5.5 8.5 5.5s7-1.5 8.5-5.5z" />
      <path d="M12 4c1.6 2 2 3.4 0 5.6C10 7.4 10.4 6 12 4z" />
    </>
  ),
  flower: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10c-1.8-2.5-1.2-5.5 0-6.5 1.2 1 1.8 4 0 6.5zM14 12c2.5-1.8 5.5-1.2 6.5 0-1 1.2-4 1.8-6.5 0zM12 14c1.8 2.5 1.2 5.5 0 6.5-1.2-1-1.8-4 0-6.5zM10 12c-2.5 1.8-5.5 1.2-6.5 0 1-1.2 4-1.8 6.5 0z" />
    </>
  ),
};

export function Icon({ name, size = 20 }: { name: keyof typeof P | string; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {P[name]}
    </svg>
  );
}
