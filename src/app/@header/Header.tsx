import Link from "next/link";

export default function Header() {
  return (
    <header className="header">
      <h1>League of Heroes</h1>
      <h3>desenvolvido por Iara Florentino</h3>
      <nav className="navigation">
        <Link href="/">Início</Link>
        <Link href="/dashboard">Dashboard</Link>
      </nav>
    </header>
  );
}
