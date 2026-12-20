import Image from "next/image";

interface YuksalishLogoProps {
  size?: number;
  className?: string;
}

export default function YuksalishLogo({
  size = 46,
  className = "",
}: YuksalishLogoProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-xl overflow-hidden border border-on-primary-container/30 bg-primary shrink-0 shadow-sm ${className}`}
    >
      <Image
        src="/images/yuksalish-logo.jpg"
        alt="Imron Yuksalish logotipi"
        fill
        sizes={`${size}px`}
        className="object-cover"
        priority
      />
    </div>
  );
}
