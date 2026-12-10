export function readProductSpecification(entry = ''): {
  title: string;
  value: string;
} {
  if (entry.startsWith('["')) {
    try {
      const pair: unknown = JSON.parse(entry);
      if (Array.isArray(pair) && pair.length === 2) {
        const [title, value] = pair;
        if (typeof title === 'string' && typeof value === 'string') {
          return { title, value };
        }
      }
    } catch {
      // Older feature text can contain literal brackets and quotation marks.
    }
  }

  const separator = entry.indexOf(':');
  if (separator > 0) {
    const title = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim();
    if (title && value) return { title, value };
  }
  return { title: '', value: entry };
}

export function writeProductSpecification({
  title,
  value,
}: ReturnType<typeof readProductSpecification>) {
  title = title.trim();
  value = value.trim();
  if (!title && !value) return '';
  return title || value.includes(':') || value.startsWith('["')
    ? JSON.stringify([title, value])
    : value;
}
