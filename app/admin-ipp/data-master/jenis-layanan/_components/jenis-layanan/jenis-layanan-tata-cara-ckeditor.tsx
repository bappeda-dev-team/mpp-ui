'use client';

import { useEffect, useState } from 'react';
import DOMPurify from 'isomorphic-dompurify';
import { isRichTataCara } from '@/lib/rich-text';
import 'ckeditor5/ckeditor5.css';

type CkEditorComponent =
  (typeof import('@ckeditor/ckeditor5-react'))['CKEditor'];
type CkEditorClass = (typeof import('ckeditor5'))['ClassicEditor'];
type CkConfig = import('ckeditor5').EditorConfig;

const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'p',
    'br',
    'strong',
    'em',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'table',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'th',
    'td',
    'figure',
    'figcaption',
    'colgroup',
    'col',
  ],
  ALLOWED_ATTR: ['class', 'style', 'colspan', 'rowspan', 'scope'],
};

export function TataCaraContent({ value }: { value: string[] }) {
  if (value.length === 0) {
    return (
      <p className="mt-2 text-sm text-white/85">Belum ada standar layanan.</p>
    );
  }

  if (isRichTataCara(value)) {
    const html = DOMPurify.sanitize(value[0], SANITIZE_CONFIG);
    return (
      <div className="mt-3 rounded-lg border border-primary/15 bg-white p-4 text-foreground">
        <div
          className="ck-content text-sm leading-6 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1.5 [&_th]:border [&_th]:border-border [&_th]:bg-muted/40 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-semibold"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-primary/15 bg-white p-4 text-foreground">
      <ol className="list-decimal space-y-1 pl-5 text-sm leading-6">
        {value.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  );
}

type CkState = {
  Component: CkEditorComponent;
  Editor: CkEditorClass;
  config: CkConfig;
};

export default function LayananTataCaraCKEditor({
  value,
  onChange,
  disabled,
  invalid,
  label,
  placeholder = 'Mendaftar melalui aplikasi MPP Digital.',
  compact = false,
}: {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  label?: string;
  placeholder?: string;
  compact?: boolean;
}) {
  const [ck, setCk] = useState<CkState | null>(null);

  useEffect(() => {
    let active = true;

    void Promise.all([
      import('@ckeditor/ckeditor5-react'),
      import('ckeditor5'),
      import('ckeditor5/translations/id.js'),
    ])
      .then(([reactMod, core, translations]) => {
        if (!active) return;
        setCk({
          Component: reactMod.CKEditor,
          Editor: core.ClassicEditor,
          config: {
            licenseKey: 'GPL',
            plugins: [
              core.Essentials,
              core.Paragraph,
              core.Bold,
              core.Italic,
              core.List,
              core.Table,
              core.TableToolbar,
              core.TableColumnResize,
              core.TableProperties,
              core.TableCellProperties,
            ],
            toolbar: [
              'undo',
              'redo',
              '|',
              'bold',
              'italic',
              '|',
              'bulletedList',
              'numberedList',
              '|',
              'insertTable',
            ],
            table: {
              contentToolbar: [
                'tableColumn',
                'tableRow',
                'mergeTableCells',
                'tableProperties',
                'tableCellProperties',
              ],
            },
            translations: [translations.default],
            root: { placeholder, label },
          } as CkConfig,
        });
      })
      .catch(() => {
        if (active) setCk(null);
      });

    return () => {
      active = false;
    };
  }, [label, placeholder]);

  const editorHeight = compact
    ? '[&_.ck-editor__editable]:min-h-40'
    : '[&_.ck-editor__editable]:min-h-[360px]';

  return (
    <div
      className={`overflow-hidden rounded-lg border bg-white focus-within:ring-2 focus-within:ring-primary/35 ${editorHeight} ${
        invalid ? 'border-red-400' : 'border-border'
      }`}
    >
      {ck ? (
        <ck.Component
          editor={ck.Editor}
          data={value}
          disabled={disabled}
          config={ck.config}
          onReady={(editor) => {
            const insertTable = Array.from(editor.ui.view.toolbar.items).find(
              (item) => {
                const itemWithButton = item as {
                  buttonView?: { label?: string };
                };
                return itemWithButton.buttonView?.label === 'Insert table';
              },
            ) as { panelPosition?: string } | undefined;

            if (insertTable) {
              insertTable.panelPosition = 's';
            }
          }}
          onChange={(_event, editor) => onChange(editor.getData())}
        />
      ) : (
        <div className={compact ? 'min-h-40' : 'min-h-[360px]'} />
      )}
    </div>
  );
}
