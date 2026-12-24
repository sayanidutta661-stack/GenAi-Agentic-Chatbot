import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getCanonicalTitle } from '../utils/pageTitles';

/**
 * Custom hook to allow individual page components to override or customize their title
 */
export function usePageTitle(customTitle?: string): void {
  const location = useLocation();

  useEffect(() => {
    const title = customTitle || getCanonicalTitle(location.pathname);
    document.title = title;
  }, [customTitle, location.pathname]);
}

/**
 * Top-level synchronizer placed inside <BrowserRouter> to ensure every route change
 * immediately updates document.title to its canonical title from public-routes.csv
 * and internops-routes.csv, even when navigating client-side.
 */
export const RouteTitleSync: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    document.title = getCanonicalTitle(location.pathname);
  }, [location.pathname]);

  return null;
};
