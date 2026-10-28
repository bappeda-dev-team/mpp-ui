export type ProcedureText = { text: string; bold?: boolean };

export type ProcedureNode = {
  type: 'p' | 'ul' | 'ol' | 'li' | 'lic';
  children: (ProcedureNode | ProcedureText)[];
};

export const emptyProcedure = JSON.stringify([
  { type: 'p', children: [{ text: '' }] },
]);

function textFromNode(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  if ('text' in node && typeof node.text === 'string') return node.text;
  if ('children' in node && Array.isArray(node.children))
    return node.children.map(textFromNode).join(' ');
  return '';
}

export function parseProcedure(value: string): ProcedureNode[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isNode))
      return upgradeInlineStages(parsed);
  } catch {
    // Plain text was used before the rich text editor was introduced.
  }
  return [{ type: 'p', children: [{ text: value }] }];
}

function isNode(value: unknown): value is ProcedureNode {
  if (!value || typeof value !== 'object') return false;
  const node = value as Record<string, unknown>;
  return (
    ['p', 'ul', 'ol', 'li', 'lic'].includes(String(node.type)) &&
    Array.isArray(node.children) &&
    node.children.every(
      (child) =>
        Boolean(child) &&
        typeof child === 'object' &&
        (typeof child.text === 'string' || isNode(child)),
    )
  );
}

export function procedureText(value: string): string {
  return parseProcedure(value).map(textFromNode).join(' ').trim();
}

export function stagesToProcedure(
  stages: { procedure: string; duration: number; requirements: string }[],
): string {
  return JSON.stringify(
    stages.flatMap((stage): ProcedureNode[] => {
      const requirements = stage.requirements
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean);
      return [
        {
          type: 'p',
          children: [
            {
              text: `${stage.procedure} (${stage.duration} menit)`,
              bold: true,
            },
          ],
        },
        ...(requirements.length
          ? [
              { type: 'p' as const, children: [{ text: 'Persyaratan:' }] },
              {
                type: 'ul' as const,
                children: requirements.map((requirement) => ({
                  type: 'li' as const,
                  children: [
                    { type: 'lic' as const, children: [{ text: requirement }] },
                  ],
                })),
              },
            ]
          : []),
      ];
    }),
  );
}

function upgradeInlineStages(nodes: ProcedureNode[]): ProcedureNode[] {
  if (nodes.length !== 1 || nodes[0].type !== 'ul') return nodes;
  const stages = nodes[0].children.map((item) => {
    if (!('type' in item) || item.type !== 'li') return null;
    const match = textFromNode(item).match(
      /^(.*?) \((\d+) menit\) — Persyaratan: (.+)$/,
    );
    if (!match) return null;
    return {
      procedure: match[1],
      duration: Number(match[2]),
      requirements: match[3].includes(', dan ')
        ? match[3]
        : match[3].replaceAll(', ', '\n'),
    };
  });
  return stages.length && stages.every((stage) => stage !== null)
    ? JSON.parse(
        stagesToProcedure(stages as NonNullable<(typeof stages)[number]>[]),
      )
    : nodes;
}
