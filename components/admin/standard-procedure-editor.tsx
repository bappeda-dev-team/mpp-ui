'use client';

import { Bold, List, ListOrdered } from 'lucide-react';
import { BoldPlugin } from '@platejs/basic-nodes/react';
import { useState } from 'react';
import type { Value } from 'platejs';
import {
  Plate,
  PlateContent,
  PlateElement,
  useEditorRef,
  usePlateEditor,
} from 'platejs/react';
import {
  ListPlugin,
  BulletedListPlugin,
  NumberedListPlugin,
  ListItemPlugin,
  ListItemContentPlugin,
} from '@platejs/list-classic/react';
import { parseProcedure } from '@/lib/standard-procedure';

const plugins = [
  BoldPlugin,
  ListPlugin,
  BulletedListPlugin.withComponent((props) => (
    <PlateElement
      as="ul"
      className="my-2 list-disc space-y-1 pl-6"
      {...props}
    />
  )),
  NumberedListPlugin.withComponent((props) => (
    <PlateElement
      as="ol"
      className="my-2 list-decimal space-y-1 pl-6"
      {...props}
    />
  )),
  ListItemPlugin.withComponent((props) => <PlateElement as="li" {...props} />),
  ListItemContentPlugin,
];

function ListButton({ type }: { type: 'ul' | 'ol' }) {
  const editor = useEditorRef();
  return (
    <button
      type="button"
      aria-label={type === 'ul' ? 'Daftar berpoin' : 'Daftar bernomor'}
      title={type === 'ul' ? 'Daftar berpoin' : 'Daftar bernomor'}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => editor.getTransforms(ListPlugin).toggle.list({ type })}
      className="interactive flex size-8 items-center justify-center rounded-md text-primary hover:bg-[#e5f1eb] focus-visible:outline-2 focus-visible:outline-primary"
    >
      {type === 'ul' ? <List size={18} /> : <ListOrdered size={18} />}
    </button>
  );
}

function BoldButton() {
  const editor = useEditorRef();
  return (
    <button
      type="button"
      aria-label="Tebalkan teks"
      title="Tebalkan teks"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => editor.getTransforms(BoldPlugin).bold.toggle()}
      className="interactive flex size-8 items-center justify-center rounded-md text-primary hover:bg-[#e5f1eb] focus-visible:outline-2 focus-visible:outline-primary"
    >
      <Bold size={17} />
    </button>
  );
}

export default function StandardProcedureEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [initialValue] = useState(() => parseProcedure(value) as Value);
  const editor = usePlateEditor({ plugins, value: initialValue });

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white focus-within:ring-2 focus-within:ring-primary/35">
      <Plate
        editor={editor}
        onValueChange={({ value: next }) => onChange(JSON.stringify(next))}
      >
        <div className="flex items-center gap-1 border-b border-border bg-[#f5f8f6] px-2 py-1">
          <BoldButton />
          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
          <ListButton type="ul" />
          <ListButton type="ol" />
          <span className="ml-2 text-xs text-muted-foreground">
            Tebalkan judul, lalu tulis persyaratan dalam poin-poin
          </span>
        </div>
        <PlateContent
          aria-label="Standar prosedur"
          className="min-h-36 px-4 py-3 text-sm leading-6 outline-none"
          placeholder="Tulis standar prosedur layanan..."
        />
      </Plate>
    </div>
  );
}
