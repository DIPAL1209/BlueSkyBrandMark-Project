import Image from "next/image";

/**
 * Drop the real logo at /public/bluesky.png (transparent PNG or SVG
 * works best on white).
 */
export default function Logo({
  className = "h-10 w-auto",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/bluesky.png"
      alt="BlueSky Brandmark"
      width={80}
      height={40}
      className={className}
      priority
    />
  );
}