import { useCallback, useEffect, useState } from 'react';
import { adminService, type AdminUser, type AdminUserFilters } from '@/features/admin/api';
import type { Pagination } from '@/shared/types/common.types';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';
import { Page, PageHead } from '@/components/app/page';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RowMenu, type RowMenuItem } from '@/components/app/row-menu';

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' });

/** "in 6h" for an invite deadline. Mirrors the timeAgo in chat/Inbox, other way round. */
function timeUntil(iso: string): string {
  const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (mins <= 0) return 'any moment';
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

const ADMIN_STATUS: Record<string, { tone: 'success' | 'warning' | 'destructive'; label: string }> = {
  ACTIVE: { tone: 'success', label: 'Active' },
  AWAITING_SETUP: { tone: 'warning', label: 'Awaiting setup' },
  INVITE_EXPIRED: { tone: 'destructive', label: 'Invite expired' },
};

/** A store's status as the vendor's subscription leaves it. */
const STORE_STATUS: Record<string, string> = {
  DRAFT: 'Not paid yet',
  ACTIVE: 'Live',
  GRACE: 'Payment overdue',
  EXPIRED: 'Hidden, lapsed',
  SUSPENDED: 'Suspended',
  BANNED: 'Banned',
};
const storeStatusLabel = (status: string) => STORE_STATUS[status] ?? status;

/**
 * One filter over two independent facts: the role (can use this console) and
 * owning a store (sells). An admin who owns a store shows under both Vendors
 * and Admins; Buyers are the accounts that are neither.
 */
type UserGroup = 'all' | 'buyers' | 'vendors' | 'admins';
const USER_GROUPS: Record<UserGroup, Pick<AdminUserFilters, 'role' | 'vendor'>> = {
  all: { role: undefined, vendor: undefined },
  buyers: { role: 'CUSTOMER', vendor: false },
  vendors: { role: undefined, vendor: true },
  admins: { role: 'ADMIN', vendor: undefined },
};
const groupOf = (f: AdminUserFilters): UserGroup =>
  f.role === 'ADMIN' ? 'admins' : f.vendor === true ? 'vendors' : f.vendor === false ? 'buyers' : 'all';

const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  const fieldError = e.errors && Object.values(e.errors)[0];
  return fieldError || e.message;
};


export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [filters, setFilters] = useState<AdminUserFilters>({ page: 1, limit: 20 });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const addToast = useUIStore((s) => s.addToast);

  // Debounced, not live per keystroke — otherwise a fast typist fires one
  // request per letter, and an earlier (shorter) query's response can land
  // after a later, more specific one and overwrite it with stale results.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setFilters((f) => (f.page === 1 ? f : { ...f, page: 1 }));
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminService.getUsers({ ...filters, search: debouncedSearch || undefined });
      setUsers(result.data);
      setPagination(result.pagination);
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Failed to load users') });
    } finally {
      setLoading(false);
    }
  }, [filters, debouncedSearch, addToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const updateRole = async (user: AdminUser, role: 'CUSTOMER' | 'ADMIN', confirmText?: string) => {
    if (user.role === role) return;
    const action = role === 'ADMIN' ? 'promote' : 'demote';
    if (!confirm(confirmText ?? `Are you sure you want to ${action} ${user.email}?`)) return;

    setUpdatingId(user.id);
    try {
      const updated = await adminService.updateUserRole(user.id, role);
      // The role endpoint does not look up the user's store, so keep the
      // row's own store fields rather than blanking the Store column.
      setUsers((current) => current.map((item) => item.id === updated.id
        ? { ...updated, isVendor: item.isVendor, storeName: item.storeName, vendorStatus: item.vendorStatus }
        : item));

      // A new admin can only sign in once they've set a password from the
      // emailed link, so a failed send is worth flagging rather than burying.
      if (updated.setupEmailSent === false) {
        addToast({
          type: 'error',
          message: `Promoted, but the password setup email to ${user.email} failed to send. They can request a link from the admin sign-in page.`,
        });
      } else {
        addToast({ type: 'success', message: `User role updated to ${role}.` });
      }
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Failed to update role') });
    } finally {
      setUpdatingId(null);
    }
  };

  const resendInvite = async (user: AdminUser) => {
    setUpdatingId(user.id);
    try {
      const { expiresAt } = await adminService.resendAdminSetup(user.id);
      setUsers((current) => current.map((item) => item.id === user.id
        ? { ...item, adminStatus: 'AWAITING_SETUP', inviteExpiresAt: expiresAt }
        : item));
      addToast({ type: 'success', message: `Setup link sent to ${user.email}.` });
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Failed to send the setup link') });
    } finally {
      setUpdatingId(null);
    }
  };

  /** What you can do to a row depends on whether the admin ever set a password. */
  const menuItems = (user: AdminUser): RowMenuItem[] => {
    if (user.role !== 'ADMIN') {
      return [{ label: 'Make admin', onSelect: () => updateRole(user, 'ADMIN') }];
    }

    if (user.adminStatus === 'ACTIVE') {
      return [{ label: 'Remove admin', danger: true, onSelect: () => updateRole(user, 'CUSTOMER') }];
    }

    // Still waiting on them. Cancelling undoes the promotion outright, which
    // also kills the outstanding link — leaving them an admin who cannot sign
    // in would be a worse state than not being one.
    return [
      { label: 'Resend invite', onSelect: () => resendInvite(user) },
      {
        label: 'Cancel invite',
        danger: true,
        onSelect: () => updateRole(
          user,
          'CUSTOMER',
          `Cancel the admin invite for ${user.email}? Their setup link stops working and they go back to being a customer.`,
        ),
      },
    ];
  };

  return (
    <Page>
      <PageHead>
        <h1 className="type-heading-1">
          Users {pagination && <span className="font-normal text-fg-muted tabular-nums">({pagination.total})</span>}
        </h1>
      </PageHead>

      <div className="flex flex-wrap items-center gap-stack-sm">
        <form
          onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, page: 1 })); }}
          role="search"
          className="w-full max-w-xs"
        >
          <SearchInput
            placeholder="Search users…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search users"
          />
        </form>
        <Select
          value={groupOf(filters)}
          onValueChange={(value) => setFilters((f) => ({ ...f, ...USER_GROUPS[value as UserGroup], page: 1 }))}
        >
          <SelectTrigger aria-label="Filter users">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="buyers">Buyers</SelectItem>
            <SelectItem value="vendors">Vendors</SelectItem>
            <SelectItem value="admins">Admins</SelectItem>
          </SelectContent>
        </Select>
      </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Store</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}><Skeleton className="h-5" /></TableCell>
                </TableRow>
              ))
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <p className="p-card text-center type-body-sm text-fg-muted">
                    No users found.
                  </p>
                </TableCell>
              </TableRow>
            ) : users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="font-semibold">{user.firstName} {user.lastName}</div>
                  <div className="type-caption text-fg-muted">{user.email}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  {user.isVendor ? (
                    <>
                      <div>{user.storeName}</div>
                      {user.vendorStatus && (
                        <div className="type-caption text-fg-muted">{storeStatusLabel(user.vendorStatus)}</div>
                      )}
                    </>
                  ) : '—'}
                </TableCell>
                <TableCell>
                  {user.adminStatus ? (
                    <>
                      <Badge variant={ADMIN_STATUS[user.adminStatus]?.tone ?? 'secondary'}>
                        {ADMIN_STATUS[user.adminStatus]?.label ?? user.adminStatus}
                      </Badge>
                      {user.adminStatus === 'AWAITING_SETUP' && user.inviteExpiresAt && (
                        <div className="mt-1 type-caption text-fg-muted">
                          link expires in {timeUntil(user.inviteExpiresAt)}
                        </div>
                      )}
                    </>
                  ) : '—'}
                </TableCell>
                <TableCell>{formatDate(user.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <RowMenu
                    items={menuItems(user)}
                    disabled={updatingId === user.id}
                    label={`Actions for ${user.email}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-stack-md">
          <Button
            variant="secondary"
            size="sm"
            disabled={!pagination.hasPrevPage}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))}
          >
            Previous
          </Button>
          <span className="type-body-sm text-fg-muted tabular-nums">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={!pagination.hasNextPage}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
          >
            Next
          </Button>
        </div>
      )}
    </Page>
  );
}
