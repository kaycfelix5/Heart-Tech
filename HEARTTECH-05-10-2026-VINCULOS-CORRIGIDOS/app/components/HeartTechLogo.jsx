export default function HeartTechLogo({ size = 38, variant = "default" }) {
  const isLight = variant === "light";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: isLight
          ? "rgba(255, 255, 255, 0.18)"
          : "linear-gradient(135deg, #0f4c5c 0%, #0e7490 65%, #22b8cf 100%)",
        border: isLight ? "1px solid rgba(255, 255, 255, 0.28)" : "none",
        boxShadow: isLight
          ? "none"
          : "0 4px 12px rgba(14, 116, 144, 0.24)",
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.6)}
        height={Math.round(size * 0.6)}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 20.5C12 20.5 4.2 15.6 4.2 9.7C4.2 7.1 6.2 5 8.8 5C10.3 5 11.4 5.7 12 6.7C12.6 5.7 13.7 5 15.2 5C17.8 5 19.8 7.1 19.8 9.7C19.8 15.6 12 20.5 12 20.5Z"
          fill="#ffffff"
          fillOpacity="0.96"
        />
        <path
          d="M8.5 11.5H10.3L11.3 9.4L12.8 13.4L13.8 11.5H15.5"
          stroke={isLight ? "#0f4c5c" : "#0e7490"}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
