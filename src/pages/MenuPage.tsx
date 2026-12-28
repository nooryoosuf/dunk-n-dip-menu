import { useParams, useSearchParams } from 'react-router-dom';
import { MenuBrowser } from '../components/MenuBrowser';

export function MenuPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  return (
    <div className="animate-page-in pt-4">
      <MenuBrowser initialCategory={categorySlug || 'all'} initialQuery={query} />
    </div>
  );
}
