import {
  parseProcedure,
  type ProcedureNode,
  type ProcedureText,
} from '@/lib/standard-procedure';

function renderNode(
  node: ProcedureNode | ProcedureText,
  key: number,
): React.ReactNode {
  if ('text' in node) {
    return node.bold ? <strong key={key}>{node.text}</strong> : node.text;
  }

  const children = node.children.map((child, index) =>
    renderNode(child, index),
  );
  if (node.type === 'ul') {
    return (
      <ul key={key} className="list-disc space-y-1 pl-5">
        {children}
      </ul>
    );
  }
  if (node.type === 'ol') {
    return (
      <ol key={key} className="list-decimal space-y-1 pl-5">
        {children}
      </ol>
    );
  }
  if (node.type === 'li') return <li key={key}>{children}</li>;
  if (node.type === 'lic') return <span key={key}>{children}</span>;
  return <p key={key}>{children}</p>;
}

type StandardServiceTableProps = {
  procedure: string;
  duration?: string;
  product?: string;
};

export default function StandardServiceTable({
  procedure,
  duration,
  product,
}: StandardServiceTableProps) {
  const nodes = parseProcedure(procedure);
  const firstParagraph = nodes.findIndex((node) => node.type === 'p');
  const procedureNodes =
    firstParagraph >= 0 ? nodes.slice(0, firstParagraph + 1) : nodes;
  const requirementNodes =
    firstParagraph >= 0 ? nodes.slice(firstParagraph + 1) : [];

  const rows = [
    {
      label: 'Tatacara',
      content: procedureNodes.length ? procedureNodes : nodes,
    },
    ...(requirementNodes.length
      ? [{ label: 'Persyaratan', content: requirementNodes }]
      : []),
    ...(duration !== undefined
      ? [
          {
            label: 'Waktu penyelesaian',
            content: [{ type: 'p' as const, children: [{ text: duration }] }],
          },
        ]
      : []),
    ...(product
      ? [
          {
            label: 'Produk layanan',
            content: [{ type: 'p' as const, children: [{ text: product }] }],
          },
        ]
      : []),
  ];

  return (
    <div className="overflow-x-auto rounded-sm border border-[#202624] bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm leading-6 text-[#17201d]">
        <thead className="bg-[#c9dced] text-center text-[13px] font-bold uppercase text-[#101817]">
          <tr>
            <th scope="col" className="w-12 border border-[#202624] px-2 py-2">
              No
            </th>
            <th scope="col" className="w-40 border border-[#202624] px-3 py-2">
              Komponen
            </th>
            <th scope="col" className="border border-[#202624] px-3 py-2">
              Uraian
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.label}>
              <td className="border border-[#202624] px-2 py-2 align-top text-center font-medium">
                {index + 1}
              </td>
              <td className="border border-[#202624] px-3 py-2 align-top font-medium">
                {row.label}
              </td>
              <td className="border border-[#202624] px-3 py-2 align-top">
                <div className="space-y-1 [&>ol]:my-1 [&>ul]:my-1">
                  {row.content.map((node, nodeIndex) =>
                    renderNode(node, nodeIndex),
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
