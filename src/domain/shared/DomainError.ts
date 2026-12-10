export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export function requireText(value: string | undefined, field: string): string {
  const text = value?.trim();
  if (!text) throw new DomainError(`Falta el campo obligatorio: ${field}`);
  return text;
}
