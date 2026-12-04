import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field } from '@/components/app/field';
import type { Editor, Errors } from '../model';

const TITLE_MAX = 100;
const DESCRIPTION_MAX = 5_000;
const describedBy = (id: string, error?: string) => (error ? `${id}-hint ${id}-error` : `${id}-hint`);

export function TitleStep({ ed, errors }: { ed: Editor; errors: Errors }) {
  const shouting = /[A-Z]{4,}/.test(ed.name) && ed.name === ed.name.toUpperCase();
  return (
    <div className="flex flex-col gap-stack-lg">
      <Field label="Title" htmlFor="title" hint={`Brand, model and key feature, e.g. “iPhone 13 128GB Midnight, battery 88%”. ${ed.name.length}/${TITLE_MAX}`} error={errors.name}>
        <Input id="title" value={ed.name} maxLength={TITLE_MAX} onChange={(e) => ed.setName(e.target.value)} aria-describedby={describedBy('title', errors.name)} aria-invalid={!!errors.name} autoComplete="off" />
      </Field>
      {shouting && <p role="status" className="type-body-sm text-warning-text">Avoid ALL CAPS: buyers find sentence case easier to read.</p>}
      <Field label="Description" htmlFor="description" hint={`Say what's included, any flaws, and why you're selling. New lines become paragraphs. ${ed.description.length.toLocaleString('en-NG')}/${DESCRIPTION_MAX.toLocaleString('en-NG')}`} error={errors.description}>
        <Textarea id="description" rows={8} value={ed.description} maxLength={DESCRIPTION_MAX} onChange={(e) => ed.setDescription(e.target.value)} aria-describedby={describedBy('description', errors.description)} aria-invalid={!!errors.description} />
      </Field>
      <Field label="Search tags (optional)" htmlFor="tags" hint="Separate with commas: other words buyers might search for.">
        <Input id="tags" value={ed.tags} onChange={(e) => ed.setTags(e.target.value)} aria-describedby="tags-hint" placeholder="e.g. smartphone, apple, unlocked" autoComplete="off" />
      </Field>
    </div>
  );
}
