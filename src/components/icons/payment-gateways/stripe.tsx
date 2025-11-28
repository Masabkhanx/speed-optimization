export const StripeIcon = ({ ...props }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="140"
      height="24"
      viewBox="0 0 140 24"
      fill="none"
      {...props}
    >
      {/* Visa */}
      <g transform="translate(0, 0)">
        <rect width="36" height="24" fill="#1A1F71" rx="2" />
        <text x="5" y="16" fill="white" fontSize="10" fontFamily="Arial">VISA</text>
      </g>

      {/* MasterCard */}
      <g transform="translate(38, 0)">
        <circle cx="12" cy="12" r="12" fill="#EB001B" />
        <circle cx="20" cy="12" r="12" fill="#F79E1B" fillOpacity="0.8" />
      </g>

      {/* Amex */}
      <g transform="translate(70, 0)">
        <rect width="24" height="24" fill="#2E77BC" rx="2" />
        <text x="2" y="16" fill="white" fontSize="10" fontFamily="Arial">AMEX</text>
      </g>

      {/* Discover */}
      <g transform="translate(100, 0)">
        <rect width="44" height="24" fill="#FF5F00" rx="2" />
        <text x="4" y="16" fill="white" fontSize="10" fontFamily="Arial">DISCOVER</text>
      </g>
    </svg>
  );
};
