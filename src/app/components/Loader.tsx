import Image from "next/image";

export default function Loader() {
  return (
    <div className="loader-overlay" role="status" aria-live="polite">
      <div className="loader-content">
        <Image src="/loader.gif" alt="" width={120} height={120} unoptimized />
        <p>A carregar...</p>
      </div>
    </div>
  );
}
