import { Link } from 'react-router-dom';
import { BRAND } from '../data/brand';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#2A1810]/[0.07] bg-[#FAF6F0] pb-24">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#685042] sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <img
            src={BRAND.logos.primary}
            alt={BRAND.name}
            className="h-6 w-auto opacity-90"
            loading="lazy"
          />
          <span className="text-[#937C6D]">·</span>
          <span>Malé, Maldives</span>
          <span className="text-[#937C6D]">·</span>
          <span>Prices in MVR</span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={BRAND.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#2A1810] transition-colors"
          >
            Instagram
          </a>
          <a
            href={BRAND.contact.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#2A1810] transition-colors"
          >
            Location
          </a>
          <Link to="/admin" className="text-[#937C6D] hover:text-[#2A1810] transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
