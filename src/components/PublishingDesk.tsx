import React, { useState } from 'react';
import {
  roles,
  changeItem,
  mayEdit,
  reviewProblem,
  type Item,
  type Role,
  type Copy,
  type Change,
} from '../content/publishing';

interface Props {
  items: Item[];
  onChange: (items: Item[]) => void;
  onRead: (id: string) => void;
}
const action =
  'min-h-11 rounded-md bg-[#165039] px-4 py-2 text-sm text-white font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-default';
const secondary =
  'min-h-11 rounded-md border border-[#607f71] text-[#174630] bg-white px-4 py-2 text-sm font-semibold cursor-pointer';

export function PublishingDesk({ items, onChange, onRead }: Props) {
  const [role, setRole] = useState<Role>(roles[0]);
  const [selected, setSelected] = useState(0);
  const item = items[selected];
  const [copy, setCopy] = useState<Copy>(item.draft);
  const [message, setMessage] = useState('');
  const [checked, setChecked] = useState(false);
  const dirty =
    copy.title !== item.draft.title || copy.body !== item.draft.body || copy.date !== item.draft.date;
  const canEdit = mayEdit(item, role);
  const reviewer = role === roles[2] && item.state === 'In review';
  const problem = reviewProblem(copy);
  const version = item.versions.length;
  const perform = (change: Change) => {
    const updated = changeItem(item, role, change);
    onChange(items.map((old, i) => (i === selected ? updated : old)));
    setCopy(updated.draft);
    setChecked(false);
    setMessage(updated.audit.at(-1) ?? '');
  };
  return (
    <section aria-labelledby="desk-title" className="space-y-5 text-[#142d25] [overflow-wrap:anywhere]">
      <div className="grid gap-5 lg:grid-cols-[1fr_18rem] items-end">
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-widest uppercase text-[#245b42]">
            Alder Crossing / Staff simulation
          </p>
          <h1 id="desk-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Publishing desk
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed">
            Edit a sample, save it and send it for review. Switch to Clerk reviewer to approve it. These roles
            are simulated. Use fictional text only. Changes stay in memory until you reload or leave the demo.
          </p>
        </div>
        <label className="text-sm font-bold">
          Act as
          <select
            className="form-control mt-2"
            value={role}
            disabled={dirty}
            onChange={(e) => {
              setRole(e.target.value as Role);
              setChecked(false);
              setMessage('');
            }}
          >
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] items-start">
        <nav aria-label="Editable samples" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {items.map((entry, i) => (
            <button
              type="button"
              className={
                'rounded-lg p-4 text-left cursor-pointer border ' +
                (selected === i ? 'bg-[#123e30] border-[#123e30] text-white' : 'border-[#b6c9be] bg-white')
              }
              key={entry.record.id}
              aria-pressed={selected === i}
              disabled={dirty}
              onClick={() => {
                setSelected(i);
                setCopy(entry.draft);
                setMessage('');
                setChecked(false);
              }}
            >
              <span className="block text-xs">
                {entry.record.departmentName} · {entry.state}
              </span>
              <strong className="block mt-1">{entry.record.typeLabel}</strong>
            </button>
          ))}
        </nav>
        <div className="min-w-0 rounded-lg bg-white border border-[#b6c9be] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <h2 className="font-bold text-xl">{item.record.typeLabel}</h2>
            <span className="text-xs font-semibold rounded-full py-1 px-3 bg-[#e6f2ec]">
              {item.state} · Public v{version}
            </span>
          </div>
          <p role="status" className="text-sm font-medium text-[#22593a]">
            {message}
          </p>
          <fieldset className="space-y-3 text-sm font-semibold" disabled={!canEdit}>
            <legend className="sr-only">Sample content</legend>
            <label className="block">
              Heading
              <input
                className="form-control mt-1"
                maxLength={90}
                value={copy.title}
                onChange={(e) => {
                  setCopy({ ...copy, title: e.target.value });
                  setMessage('');
                }}
              />
            </label>
            <label className="block">
              {item.record.type === 'event' ? 'Event date' : 'Record date'}
              <input
                className="form-control mt-1"
                type="date"
                value={copy.date}
                onChange={(e) => setCopy({ ...copy, date: e.target.value })}
              />
            </label>
            <label className="block">
              Accessible text
              <textarea
                className="form-control mt-1"
                rows={3}
                maxLength={700}
                value={copy.body}
                onChange={(e) => setCopy({ ...copy, body: e.target.value })}
              />
            </label>
          </fieldset>
          {problem && (
            <p role="alert" className="text-sm text-[#943229]">
              {problem}
            </p>
          )}
          {dirty && (
            <p className="text-sm">
              Save or discard edits to switch roles or items. Leaving this screen discards unsaved edits.
            </p>
          )}
          {reviewer && (
            <label className="flex gap-2 items-start text-sm">
              <input
                className="mt-1 size-4 shrink-0"
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
              />
              I checked the heading, plain-language equivalent, date and department.
            </label>
          )}
          {!canEdit && !reviewer && (
            <p className="text-sm">
              {item.state === 'In review'
                ? 'Awaiting Clerk reviewer.'
                : 'Choose the ' + item.record.departmentName + ' author to edit.'}
            </p>
          )}
          <div className="flex gap-2 flex-wrap">
            {canEdit && (
              <>
                <button className={action} disabled={!dirty} onClick={() => perform({ action: 'save', copy })}>
                  Save draft
                </button>
                {dirty && (
                  <button className={secondary} onClick={() => setCopy(item.draft)}>
                    Discard edits
                  </button>
                )}
                <button
                  className={secondary}
                  disabled={dirty || !!problem || item.state !== 'Draft'}
                  onClick={() => perform({ action: 'submit' })}
                >
                  Send for review
                </button>
              </>
            )}
            {reviewer && (
              <>
                <button
                  className={action}
                  disabled={!checked || !!problem}
                  onClick={() => perform({ action: 'publish' })}
                >
                  Approve and publish
                </button>
                <button className={secondary} onClick={() => perform({ action: 'return' })}>
                  Return to author
                </button>
              </>
            )}
            <button className={secondary} disabled={dirty} onClick={() => onRead(item.record.id)}>
              View resident record
            </button>
          </div>
          <details className="border-t border-[#b6c9be] pt-3 text-sm">
            <summary className="cursor-pointer py-2 font-bold">Version history and audit log</summary>
            <ul className="space-y-2">
              {item.versions.map((v) => (
                <li key={v.version} className="border-b border-[#b6c9be] py-2">
                  v{v.version} · {v.copy.title} · {v.copy.date}
                  <p className="my-2">{v.copy.body}</p>
                  {canEdit && v.version !== version && (
                    <button
                      className={secondary}
                      disabled={dirty}
                      onClick={() => perform({ action: 'restore', version: v.version })}
                    >
                      Restore v{v.version} as draft
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <ol className="mt-4 list-decimal pl-5">
              {item.audit.map((event, i) => (
                <li key={i}>{event}</li>
              ))}
            </ol>
          </details>
        </div>
      </div>
    </section>
  );
}
