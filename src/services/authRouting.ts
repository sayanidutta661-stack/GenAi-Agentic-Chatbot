import { UserRole } from './databaseService';

export interface IntendedLocation {
  pathname?: string;
  search?: string;
  hash?: string;
}

const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001F\u007F]/;

const isSafeInternalPathname = (pathname: string | undefined): pathname is string => {
  if (!pathname) return false;
  if (!pathname.startsWith('/')) return false;
  if (pathname.startsWith('//')) return false;
  if (pathname.includes('\\')) return false;
  if (CONTROL_CHARACTER_PATTERN.test(pathname)) return false;
  return true;
};

const safeSearch = (search: string | undefined): string => {
  if (!search || !search.startsWith('?')) return '';
  if (CONTROL_CHARACTER_PATTERN.test(search)) return '';
  return search;
};

const safeHash = (hash: string | undefined): string => {
  if (!hash || !hash.startsWith('#')) return '';
  if (CONTROL_CHARACTER_PATTERN.test(hash)) return '';
  return hash;
};

export const getPostLoginDestination = (role: UserRole | undefined, from?: IntendedLocation): string => {
  if (isSafeInternalPathname(from?.pathname)) {
    return `${from.pathname}${safeSearch(from.search)}${safeHash(from.hash)}`;
  }
  if (role === 'admin') return '/admin/knowledge-base';
  if (role === 'intern') return '/interns-os/dashboard';
  return '/dashboard';
};
