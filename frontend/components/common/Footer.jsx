import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-black">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-blue-600">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
              <span>Karaoke<span className="text-blue-600">Maker</span></span>
            </Link>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Transform any song into a karaoke track with AI-powered vocal removal and lyrics synchronization.
            </p>
          </div>
          
          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Product</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link href="/upload" className="hover:text-blue-600 dark:hover:text-blue-400">Vocal Remover</Link></li>
              <li><Link href="/player" className="hover:text-blue-600 dark:hover:text-blue-400">Karaoke Player</Link></li>
              <li><Link href="/analytics" className="hover:text-blue-600 dark:hover:text-blue-400">Analytics</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Resources</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link href="/#features" className="hover:text-blue-600 dark:hover:text-blue-400">How It Works</Link></li>
              <li><Link href="/upload" className="hover:text-blue-600 dark:hover:text-blue-400">Get Started</Link></li>
              <li><Link href="/analytics" className="hover:text-blue-600 dark:hover:text-blue-400">Track Your Progress</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Legal</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li><Link href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-blue-600 dark:hover:text-blue-400">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 border-t border-gray-200 pt-8 text-center text-sm text-gray-600 dark:border-gray-800 dark:text-gray-400">
          <p>&copy; {new Date().getFullYear()} Karaoke Maker. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
