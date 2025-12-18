import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-blue-600 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-xl font-bold">Karaoke Maker</Link>
        <ul className="flex space-x-4">
          <li><Link href="/" className="hover:underline">Home</Link></li>
          <li><Link href="/upload" className="hover:underline">Create Karaoke</Link></li>
          <li><Link href="/player" className="hover:underline">Player</Link></li>
          <li><Link href="/analytics" className="hover:underline">Analytics</Link></li>
        </ul>
      </div>
    </nav>
  );
}
