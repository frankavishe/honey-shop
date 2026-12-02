import Image from "next/image";
import { HoneyJar } from "./HoneyJar";

export function ProductImage({
  src,
  alt,
  color,
  label,
  sizes = "(max-width: 768px) 50vw, 25vw",
  priority,
}: {
  src?: string | null;
  alt: string;
  color: string;
  label?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (src) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />;
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center" role="img" aria-label={alt}>
      <HoneyJar color={color} label={label} className="h-[78%] w-auto" />
    </div>
  );
}
