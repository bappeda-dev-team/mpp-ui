export function htmlToTataCara(html: string): string[] {
  const trimmed = html.trim();
  if (trimmed === '' || trimmed === '<p>&nbsp;</p>') return [];

  const text = trimmed
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  if (text === '') return [];

  return [trimmed];
}

export function isRichTataCara(value: string[]): boolean {
  return value.length === 1 && /<[a-z][\s\S]*>/i.test(value[0]);
}

