import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus as PlusIcon, HierarchySquare as TreeIcon, Trash as TrashIcon, X as XIcon,
  ChevronDown as ChevronDownIcon, ChevronRight as ChevronRightIcon,
} from 'reicon-react';
import { adminService, type AdminCategory, type CreateCategoryData, type UpdateCategoryData } from '@/features/admin/api';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';
import { Field } from '@/components/app/field';
import { Page, PageHead } from '@/components/app/page';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  const fieldError = e.errors && Object.values(e.errors)[0];
  return fieldError || e.message;
};


const ROW = 'flex min-h-control-lg cursor-pointer items-center gap-stack-sm rounded-control py-1 hover:bg-surface-hover';
const ROW_BODY = 'flex min-w-0 flex-1 flex-col';
// a field's usual fill is one step from the panel it sits on, so it steps back to the page's
const ON_SURFACE = 'bg-canvas';
// a Radix select item cannot have an empty value
const NO_PARENT = 'none';

export default function AdminCategories() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<AdminCategory | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formIcon, setFormIcon] = useState('');
  const [formParentId, setFormParentId] = useState('');
  const [formSortOrder, setFormSortOrder] = useState('0');
  const [formIsActive, setFormIsActive] = useState(true);
  // Categories whose subcategories are showing.
  const [open, setOpen] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /**
   * The taxonomy is two levels: categories, and the subcategories listings are
   * filed under. A subcategory whose parent is missing from the list is shown
   * at the top level rather than dropped, so it can still be found and fixed.
   */
  const groups = useMemo(() => {
    const ids = new Set(categories.map((c) => c.id));
    const byOrder = (a: AdminCategory, b: AdminCategory) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);
    const tops = categories.filter((c) => !c.parentId || !ids.has(c.parentId)).sort(byOrder);
    return tops.map((top) => ({
      top,
      subs: categories.filter((c) => c.parentId === top.id).sort(byOrder),
    }));
  }, [categories]);
  const subCount = categories.length - groups.length;
  const topOptions = groups.map((g) => g.top);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getCategories(true);
      setCategories(data);
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Failed to load categories') });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const resetForm = () => {
    setFormName('');
    setFormDesc('');
    setFormImage('');
    setFormIcon('');
    setFormParentId('');
    setFormSortOrder('0');
    setFormIsActive(true);
  };

  const handleSelectCategory = (cat: AdminCategory) => {
    setSelectedCategory(cat);
    setIsCreating(false);
    if (cat.parentId) setOpen((prev) => new Set(prev).add(cat.parentId!));
    setFormName(cat.name);
    setFormDesc(cat.description || '');
    setFormImage(cat.image || '');
    setFormIcon(cat.icon || '');
    setFormParentId(cat.parentId || '');
    setFormSortOrder(String(cat.sortOrder));
    setFormIsActive(cat.isActive);
  };

  /** With a parent: a new subcategory under it. Without: a new top-level category. */
  const handleCreate = (parentId?: string) => {
    setSelectedCategory(null);
    setIsCreating(true);
    resetForm();
    if (parentId) {
      setFormParentId(parentId);
      setOpen((prev) => new Set(prev).add(parentId));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    try {
      const results = await adminService.uploadImages(Array.from(files), 'categories');
      if (results.length > 0) {
        setFormImage(results[0].signedUrl);
        addToast({ type: 'success', message: 'Category image uploaded.' });
      }
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Image upload failed') });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      addToast({ type: 'error', message: 'Category name is required.' });
      return;
    }

    setSaving(true);
    const data: CreateCategoryData = {
      name: formName.trim(),
      description: formDesc.trim() || null,
      image: formImage.trim() || null,
      icon: formIcon.trim() || null,
      parentId: formParentId || null,
      sortOrder: parseInt(formSortOrder) || 0,
      isActive: formIsActive,
    };

    try {
      if (isCreating) {
        await adminService.createCategory(data);
        addToast({ type: 'success', message: 'Category created.' });
      } else if (selectedCategory) {
        await adminService.updateCategory(selectedCategory.id, data as UpdateCategoryData);
        addToast({ type: 'success', message: 'Category updated.' });
      }
      fetchCategories();
      setSelectedCategory(null);
      setIsCreating(false);
      resetForm();
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Failed to save category') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Deactivate "${name}"? Products in this category will remain but the category will be hidden.`)) return;
    try {
      await adminService.deleteCategory(id);
      addToast({ type: 'success', message: `"${name}" deactivated.` });
      if (selectedCategory?.id === id) {
        setSelectedCategory(null);
        resetForm();
      }
      fetchCategories();
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Failed to delete category') });
    }
  };

  const showForm = isCreating || selectedCategory;
  // What the form is about, in the admin's words: a category or a subcategory.
  const formParentName = topOptions.find((c) => c.id === formParentId)?.name;
  const kind = formParentId ? 'subcategory' : 'category';
  const formTitle = isCreating
    ? formParentName ? `New subcategory in ${formParentName}` : 'New category'
    : `Edit ${kind}: ${selectedCategory?.name}`;
  // A category with subcategories cannot move under another; the server
  // refuses it, so the field is locked rather than offered.
  const hasChildren = !!selectedCategory && categories.some((c) => c.parentId === selectedCategory.id);

  return (
    <Page>
      <PageHead>
        <h1 className="type-heading-1">
          Categories{' '}
          <span className="type-body-sm text-fg-muted tabular-nums">
            {groups.length} categories · {subCount} subcategories
          </span>
        </h1>
        <Button size="sm" onClick={() => handleCreate()}>
          <PlusIcon aria-hidden />
          Add category
        </Button>
      </PageHead>

      {/* List beside the editor — the same split the detail pages use. */}
      <div className="grid items-start gap-stack-lg lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {loading ? (
            <div className="flex flex-col gap-stack-sm">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-control-md" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="grid justify-items-center gap-stack-sm py-section text-center">
              <TreeIcon aria-hidden className="size-icon-2xl text-fg-muted" />
              <h2 className="type-heading-4">No categories yet</h2>
              <p className="type-caption text-fg-muted">Create your first category to organize listings.</p>
            </div>
          ) : (
            <div>
              {groups.map(({ top, subs }) => {
                const isOpen = open.has(top.id);
                const listings = subs.reduce((n, s) => n + (s.productCount ?? 0), top.productCount ?? 0);
                return (
                  <div key={top.id}>
                    <div
                      className={cn(ROW, 'px-2', selectedCategory?.id === top.id && 'bg-brand-bg-subtle hover:bg-brand-bg-subtle')}
                      onClick={() => handleSelectCategory(top)}
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className={subs.length === 0 ? 'invisible' : undefined}
                        aria-expanded={isOpen}
                        aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${top.name}`}
                        onClick={(e) => { e.stopPropagation(); toggle(top.id); }}
                        disabled={subs.length === 0}
                      >
                        {isOpen ? <ChevronDownIcon aria-hidden /> : <ChevronRightIcon aria-hidden />}
                      </Button>
                      {top.image && (
                        <img src={top.image} alt="" className="size-control-sm shrink-0 rounded-control object-cover" />
                      )}
                      <div className={cn(ROW_BODY, !top.isActive && 'opacity-dim')}>
                        <span className="type-label">{top.name}</span>
                        <span className="type-caption text-fg-muted">
                          {subs.length} {subs.length === 1 ? 'subcategory' : 'subcategories'} · {listings} {listings === 1 ? 'listing' : 'listings'}
                        </span>
                      </div>
                      {!top.isActive && <Badge variant="secondary">Inactive</Badge>}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title={`Add a subcategory to ${top.name}`}
                        aria-label={`Add a subcategory to ${top.name}`}
                        onClick={(e) => { e.stopPropagation(); handleCreate(top.id); }}
                      >
                        <PlusIcon aria-hidden />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-error-text"
                        title="Deactivate"
                        aria-label={`Deactivate ${top.name}`}
                        onClick={(e) => { e.stopPropagation(); handleDelete(top.id, top.name); }}
                      >
                        <TrashIcon aria-hidden />
                      </Button>
                    </div>

                    {isOpen && subs.map((sub) => (
                      <div
                        key={sub.id}
                        // indented past the parent's chevron, so the two levels read as a tree
                        className={cn(ROW, 'pr-2 pl-16', selectedCategory?.id === sub.id && 'bg-brand-bg-subtle hover:bg-brand-bg-subtle')}
                        onClick={() => handleSelectCategory(sub)}
                      >
                        <div className={cn(ROW_BODY, !sub.isActive && 'opacity-dim')}>
                          <span className="type-body-sm">{sub.name}</span>
                          <span className="type-caption text-fg-muted">{sub.productCount ?? 0} {sub.productCount === 1 ? 'listing' : 'listings'}</span>
                        </div>
                        {!sub.isActive && <Badge variant="secondary">Inactive</Badge>}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-error-text"
                          title="Deactivate"
                          aria-label={`Deactivate ${sub.name}`}
                          onClick={(e) => { e.stopPropagation(); handleDelete(sub.id, sub.name); }}
                        >
                          <TrashIcon aria-hidden />
                        </Button>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Edit Panel */}
        <aside className="rounded-card bg-surface-default p-card-sm lg:sticky lg:top-header">
          {showForm ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-stack-md">
              <h2 className="type-heading-3">{formTitle}</h2>

              <Field label="Name *" htmlFor="catName">
                <Input
                  id="catName"
                  type="text"
                  className={ON_SURFACE}
                  placeholder="Category name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </Field>

              <Field label="Description" htmlFor="catDesc">
                <Textarea
                  id="catDesc"
                  className={ON_SURFACE}
                  rows={3}
                  placeholder="Category description"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </Field>

              <Field label="Image">
                {formImage && (
                  <div className="relative w-fit">
                    <img src={formImage} alt="" className="block size-24 rounded-panel object-cover" />
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon-xs"
                      className="absolute top-1 right-1"
                      onClick={() => setFormImage('')}
                      aria-label="Remove image"
                    >
                      <XIcon aria-hidden />
                    </Button>
                  </div>
                )}
                <Input
                  type="file"
                  accept="image/*"
                  aria-label="Image"
                  className={ON_SURFACE}
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                {uploadingImage && <p className="type-caption text-fg-muted">Uploading…</p>}
              </Field>

              <Field label="Icon Name" htmlFor="catIcon">
                <Input
                  id="catIcon"
                  type="text"
                  className={ON_SURFACE}
                  placeholder="e.g. smartphone"
                  value={formIcon}
                  onChange={(e) => setFormIcon(e.target.value)}
                />
              </Field>

              <Field
                label="Belongs to"
                htmlFor="catParent"
                hint={hasChildren
                  ? 'This category has subcategories, so it stays top-level.'
                  : 'Listings are filed under subcategories, and filters are set per subcategory.'}
              >
                <Select
                  value={formParentId || NO_PARENT}
                  onValueChange={(v) => setFormParentId(v === NO_PARENT ? '' : v)}
                  disabled={hasChildren}
                >
                  <SelectTrigger id="catParent" className={cn('w-full', ON_SURFACE)}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_PARENT}>Nothing: this is a top-level category</SelectItem>
                    {/* Only categories can hold subcategories: two levels, no more. */}
                    {topOptions
                      .filter((c) => c.id !== selectedCategory?.id)
                      .map((c) => (
                        <SelectItem key={c.id} value={c.id}>Subcategory of {c.name}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Sort Order" htmlFor="catOrder">
                <Input
                  id="catOrder"
                  type="number"
                  min="0"
                  className={cn('tabular-nums', ON_SURFACE)}
                  value={formSortOrder}
                  onChange={(e) => setFormSortOrder(e.target.value)}
                />
              </Field>

              <Label className="min-h-control-sm">
                <Checkbox checked={formIsActive} onCheckedChange={(v) => setFormIsActive(v === true)} />
                Active
              </Label>

              <div className="flex flex-col gap-stack-sm">
                <Button type="submit" className="w-full" disabled={saving}>
                  {saving ? 'Saving…' : `${isCreating ? 'Create' : 'Save'} ${kind}`}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => { setSelectedCategory(null); setIsCreating(false); resetForm(); }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-stack-sm">
              <h2 className="type-heading-3">Category details</h2>
              <p className="type-body-sm text-fg-muted">
                Select a category or subcategory to edit. Use + on a category to add a subcategory to it.
              </p>
            </div>
          )}
        </aside>
      </div>
    </Page>
  );
}
