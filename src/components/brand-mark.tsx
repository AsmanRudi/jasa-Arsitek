import Image from "next/image";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-mark ${className}`} aria-hidden="true">
      <Image src="/images/ruang-arsitek-mark.png" alt="" width={218} height={321} />
    </span>
  );
}
