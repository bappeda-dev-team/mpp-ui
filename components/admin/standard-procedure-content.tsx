import {
  parseProcedure,
  type ProcedureNode,
  type ProcedureText,
} from '@/lib/standard-procedure';

function renderNode(
  node: ProcedureNode | ProcedureText,
  key: number,
): React.ReactNode {
  if ('text' in node)
    return node.bold ? <strong key={key}>{node.text}</strong> : node.text;
  const children = node.children.map((child, index) =>
    renderNode(child, index),
  );
  if (node.type === 'ul')
    return (
      <ul key={key} className="list-disc space-y-1 pl-5">
        {children}
      </ul>
    );
  if (node.type === 'ol')
    return (
      <ol key={key} className="list-decimal space-y-1 pl-5">
        {children}
      </ol>
    );
  if (node.type === 'li') return <li key={key}>{children}</li>;
  if (node.type === 'lic') return <span key={key}>{children}</span>;
  return <p key={key}>{children}</p>;
}

export default function StandardProcedureContent({ value }: { value: string }) {
  return (
    <div className="space-y-1 text-sm leading-7 [&>ul+p]:mt-5 [&>ul]:mb-2">
      {parseProcedure(value).map((node, index) => renderNode(node, index))}
    </div>
  );
}
