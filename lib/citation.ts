import type { Source } from '@/API/source.api';

export type CitationStyle = 'APA' | 'MLA' | 'Chicago' | 'Harvard';

export function generateCitation(source: Source, style: CitationStyle = 'APA'): string {
  const authors = source.authors && source.authors.length > 0 ? source.authors : ['Unknown'];
  const title = source.title || 'Untitled';
  const year = source.year || 'n.d.';
  const publication = source.publication || '';

  switch (style) {
    case 'APA':
      return generateAPA(authors, title, year, publication, source.externalUrl);
    case 'MLA':
      return generateMLA(authors, title, year, publication, source.externalUrl);
    case 'Chicago':
      return generateChicago(authors, title, year, publication, source.externalUrl);
    case 'Harvard':
      return generateHarvard(authors, title, year, publication, source.externalUrl);
    default:
      return generateAPA(authors, title, year, publication, source.externalUrl);
  }
}

function generateAPA(
  authors: string[],
  title: string,
  year: string | number,
  publication: string,
  url?: string | null
): string {
  const authorStr = formatAuthorsAPA(authors);
  const pubStr = publication ? `${publication}. ` : '';
  const urlStr = url ? `Retrieved from ${url}` : '';
  return `${authorStr} (${year}). ${title}. ${pubStr}${urlStr}`.trim();
}

function generateMLA(
  authors: string[],
  title: string,
  year: string | number,
  publication: string,
  url?: string | null
): string {
  const authorStr = formatAuthorsMLA(authors);
  const pubStr = publication ? `${publication}, ` : '';
  const urlStr = url ? `${url}. ` : '';
  return `${authorStr} "${title}." ${pubStr}${year}. ${urlStr}`.trim();
}

function generateChicago(
  authors: string[],
  title: string,
  year: string | number,
  publication: string,
  url?: string | null
): string {
  const authorStr = formatAuthorsChicago(authors);
  const pubStr = publication ? `${publication}. ` : '';
  const urlStr = url ? `${url}. ` : '';
  return `${authorStr} ${title}. ${pubStr}${year}. ${urlStr}`.trim();
}

function generateHarvard(
  authors: string[],
  title: string,
  year: string | number,
  publication: string,
  url?: string | null
): string {
  const authorStr = formatAuthorsHarvard(authors);
  const pubStr = publication ? `${publication}. ` : '';
  const urlStr = url ? `Available at: ${url}` : '';
  return `${authorStr} (${year}) ${title}. ${pubStr}${urlStr}`.trim();
}

function formatAuthorsAPA(authors: string[]): string {
  if (authors.length === 0) return 'Unknown';
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return `${authors[0]} & ${authors[1]}`;
  return `${authors[0]} et al.`;
}

function formatAuthorsMLA(authors: string[]): string {
  if (authors.length === 0) return 'Unknown.';
  if (authors.length === 1) return `${authors[0]}.`;
  if (authors.length === 2) return `${authors[0]}, and ${authors[1]}.`;
  return `${authors[0]}, et al.`;
}

function formatAuthorsChicago(authors: string[]): string {
  if (authors.length === 0) return 'Unknown.';
  if (authors.length === 1) return `${authors[0]}.`;
  if (authors.length === 2) return `${authors[0]} and ${authors[1]}.`;
  return `${authors[0]} et al.`;
}

function formatAuthorsHarvard(authors: string[]): string {
  if (authors.length === 0) return 'Unknown';
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return `${authors[0]} and ${authors[1]}`;
  return `${authors[0]} et al.`;
}
