"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  Ban,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Mail,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { User, UserRole } from "@/types/user";

type StatusFilter = "all" | "active" | "inactive" | "verified" | "unverified";
type SortKey = "name" | "role" | "status" | "created" | "activity";
type SortDirection = "asc" | "desc";

type UserForm = Pick<
  User,
  "first_name" | "last_name" | "email" | "phone_number" | "whatsapp_number" | "role" | "country_of_residence" | "preferred_language" | "is_active" | "is_verified"
>;

const PAGE_SIZE = 6;

const seededUsers: User[] = [
  {
    id: 14,
    email: "amara.otieno@example.com",
    first_name: "Amara",
    last_name: "Otieno",
    phone_number: "+254 712 445 908",
    whatsapp_number: "+254 712 445 908",
    role: "external",
    preferred_language: "English",
    country_of_residence: "Kenya",
    is_returning_guest: true,
    special_preferences: { room: "Quiet room", dining: "Seafood dinners" },
    is_active: true,
    is_verified: true,
    assigned_properties: [],
    date_joined: "2025-11-18T08:30:00Z",
    last_login: "2026-07-19T12:15:00Z",
  },
  {
    id: 21,
    email: "reservations@kifaru.com",
    first_name: "Nia",
    last_name: "Muthoni",
    phone_number: "+254 722 901 114",
    whatsapp_number: "+254 722 901 114",
    role: "concierge",
    preferred_language: "English",
    country_of_residence: "Kenya",
    is_returning_guest: false,
    special_preferences: {},
    is_active: true,
    is_verified: true,
    assigned_properties: ["Ocean Kifaru", "Msambweni Kifaru"],
    date_joined: "2025-09-02T10:10:00Z",
    last_login: "2026-08-12T16:25:00Z",
  },
  {
    id: 25,
    email: "admin@kifaru.com",
    first_name: "Daniel",
    last_name: "Mwangi",
    phone_number: "+254 733 441 008",
    whatsapp_number: "+254 733 441 008",
    role: "admin",
    preferred_language: "English",
    country_of_residence: "Kenya",
    is_returning_guest: false,
    special_preferences: {},
    is_active: true,
    is_verified: true,
    assigned_properties: [],
    date_joined: "2025-06-14T07:45:00Z",
    last_login: "2026-08-15T08:30:00Z",
  },
  {
    id: 32,
    email: "julia.meyer@example.com",
    first_name: "Julia",
    last_name: "Meyer",
    phone_number: "+49 152 3098 4412",
    whatsapp_number: "+49 152 3098 4412",
    role: "external",
    preferred_language: "German",
    country_of_residence: "Germany",
    is_returning_guest: false,
    special_preferences: { arrival: "Airport pickup" },
    is_active: true,
    is_verified: false,
    assigned_properties: [],
    date_joined: "2026-02-21T13:05:00Z",
    last_login: "2026-07-04T09:20:00Z",
  },
  {
    id: 37,
    email: "coast.manager@kifaru.com",
    first_name: "Lydia",
    last_name: "Achieng",
    phone_number: "+254 701 118 672",
    whatsapp_number: "+254 701 118 672",
    role: "property_manager",
    preferred_language: "English",
    country_of_residence: "Kenya",
    is_returning_guest: false,
    special_preferences: {},
    is_active: true,
    is_verified: true,
    assigned_properties: ["Kifaru Coast House", "Kifaru Pool Residence"],
    date_joined: "2025-10-09T11:40:00Z",
    last_login: "2026-08-10T15:12:00Z",
  },
  {
    id: 43,
    email: "operations@kifaru.com",
    first_name: "Samuel",
    last_name: "Kariuki",
    phone_number: "+254 745 220 908",
    whatsapp_number: "+254 745 220 908",
    role: "staff",
    preferred_language: "English",
    country_of_residence: "Kenya",
    is_returning_guest: false,
    special_preferences: {},
    is_active: false,
    is_verified: true,
    assigned_properties: ["Kifaru Garden House"],
    date_joined: "2025-08-27T09:00:00Z",
    last_login: "2026-05-18T12:22:00Z",
  },
  {
    id: 51,
    email: "noah.bennett@example.com",
    first_name: "Noah",
    last_name: "Bennett",
    phone_number: "+44 7700 900313",
    whatsapp_number: "+44 7700 900313",
    role: "external",
    preferred_language: "English",
    country_of_residence: "United Kingdom",
    is_returning_guest: true,
    special_preferences: { room: "Workspace", dining: "Vegetarian" },
    is_active: false,
    is_verified: false,
    assigned_properties: [],
    date_joined: "2026-01-12T17:35:00Z",
    last_login: "2026-03-07T06:45:00Z",
  },
  {
    id: 59,
    email: "miriam.nduta@example.com",
    first_name: "Miriam",
    last_name: "Nduta",
    phone_number: "+254 711 883 009",
    whatsapp_number: "+254 711 883 009",
    role: "external",
    preferred_language: "Swahili",
    country_of_residence: "Kenya",
    is_returning_guest: false,
    special_preferences: { arrival: "Late check-in" },
    is_active: true,
    is_verified: true,
    assigned_properties: [],
    date_joined: "2026-06-03T14:15:00Z",
    last_login: "2026-08-01T19:18:00Z",
  },
];

function roleLabel(role: UserRole) {
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function fullName(user: User) {
  return `${user.first_name} ${user.last_name}`.trim();
}

function initials(user: User) {
  return `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function activityLabel(value: string) {
  const days = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 86400000));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function emptyForm(role: UserRole): UserForm {
  return {
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    whatsapp_number: "",
    role,
    country_of_residence: "",
    preferred_language: "English",
    is_active: true,
    is_verified: false,
  };
}

function sortValue(user: User, key: SortKey) {
  switch (key) {
    case "name":
      return fullName(user).toLowerCase();
    case "role":
      return user.role;
    case "status":
      return `${user.is_active ? "active" : "inactive"}-${user.is_verified ? "verified" : "unverified"}`;
    case "created":
      return new Date(user.date_joined).getTime();
    case "activity":
      return new Date(user.last_login).getTime();
  }
}

export default function AdminGuestsPage() {
  const [users, setUsers] = useState<User[]>(seededUsers);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("activity");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [confirmUser, setConfirmUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm(seededUsers[0]?.role ?? "external"));
  const [toast, setToast] = useState<string | null>(null);

  const availableRoles = useMemo(
    () => Array.from(new Set(users.map((user) => user.role))).sort(),
    [users],
  );

  const stats = useMemo(() => {
    const byRole = availableRoles.map((role) => ({
      role,
      count: users.filter((user) => user.role === role).length,
    }));

    return {
      total: users.length,
      active: users.filter((user) => user.is_active).length,
      inactive: users.filter((user) => !user.is_active).length,
      verified: users.filter((user) => user.is_verified).length,
      byRole,
    };
  }, [availableRoles, users]);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return users
      .filter((user) => {
        const searchable = [
          fullName(user),
          user.email,
          user.phone_number,
          user.whatsapp_number,
          user.country_of_residence,
          user.preferred_language,
          roleLabel(user.role),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch = !normalizedQuery || searchable.includes(normalizedQuery);
        const matchesRole = roleFilter === "all" || user.role === roleFilter;
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && user.is_active) ||
          (statusFilter === "inactive" && !user.is_active) ||
          (statusFilter === "verified" && user.is_verified) ||
          (statusFilter === "unverified" && !user.is_verified);

        return matchesSearch && matchesRole && matchesStatus;
      })
      .sort((a, b) => {
        const aValue = sortValue(a, sortKey);
        const bValue = sortValue(b, sortKey);
        const direction = sortDirection === "asc" ? 1 : -1;

        if (aValue > bValue) return direction;
        if (aValue < bValue) return -direction;
        return 0;
      });
  }, [query, roleFilter, sortDirection, sortKey, statusFilter, users]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const largestRole = [...stats.byRole].sort((a, b) => b.count - a.count)[0];
  const loading = false;
  const error: string | null = null;

  const updateToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const resetFilters = () => {
    setQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
    setSortKey("activity");
    setSortDirection("desc");
    setPage(1);
  };

  const openCreate = () => {
    setEditingUser(null);
    setForm(emptyForm(availableRoles[0] ?? "external"));
    setEditorOpen(true);
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    setEditorOpen(true);
    setForm({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone_number: user.phone_number ?? "",
      whatsapp_number: user.whatsapp_number ?? "",
      role: user.role,
      country_of_residence: user.country_of_residence ?? "",
      preferred_language: user.preferred_language ?? "",
      is_active: user.is_active,
      is_verified: user.is_verified,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (editingUser) {
      setUsers((current) =>
        current.map((user) =>
          user.id === editingUser.id
            ? {
                ...user,
                ...form,
                phone_number: form.phone_number || undefined,
                whatsapp_number: form.whatsapp_number || undefined,
                country_of_residence: form.country_of_residence || undefined,
                preferred_language: form.preferred_language || undefined,
              }
            : user,
        ),
      );
      updateToast("User profile updated.");
    } else {
      const nextUser: User = {
        id: Date.now(),
        ...form,
        phone_number: form.phone_number || undefined,
        whatsapp_number: form.whatsapp_number || undefined,
        country_of_residence: form.country_of_residence || undefined,
        preferred_language: form.preferred_language || undefined,
        is_returning_guest: false,
        special_preferences: {},
        assigned_properties: [],
        date_joined: new Date().toISOString(),
        last_login: new Date().toISOString(),
      };
      setUsers((current) => [nextUser, ...current]);
      updateToast("User profile created.");
    }

    setEditorOpen(false);
    setEditingUser(null);
  };

  const toggleUserStatus = () => {
    if (!confirmUser) return;
    setUsers((current) =>
      current.map((user) =>
        user.id === confirmUser.id ? { ...user, is_active: !user.is_active } : user,
      ),
    );
    updateToast(`${fullName(confirmUser)} ${confirmUser.is_active ? "deactivated" : "activated"}.`);
    setConfirmUser(null);
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(key === "name" || key === "role" ? "asc" : "desc");
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-6 pb-8">
      <div className="relative overflow-hidden rounded-xl border border-black/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(250,247,241,0.92)_52%,rgba(238,224,188,0.52))] p-5 shadow-[0_18px_60px_rgba(28,28,28,0.08)] backdrop-blur md:p-7">
        <div className="absolute inset-x-0 top-0 h-px bg-white/80" />
        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex rounded-full border border-[var(--kifaru-accent)]/25 bg-white/55 px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)] shadow-sm">
              Access desk
            </p>
            <h1 className="m-0 font-serif text-4xl font-medium leading-tight text-[var(--kifaru-primary)] md:text-5xl">
              Guests & Users
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--kifaru-body)]">
              Manage guest profiles, staff access, verification, and account status from one operational workspace.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row xl:items-center">
            <div className="rounded-xl border border-white/70 bg-white/55 px-4 py-3 shadow-sm backdrop-blur">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--kifaru-body)]">Workspace</p>
              <p className="mt-1 text-sm font-semibold text-[var(--kifaru-primary)]">{stats.active} active accounts</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setStatusFilter("unverified")}
              className="h-11 border-[var(--kifaru-chip)] bg-white/70 px-4 text-[var(--kifaru-primary)] shadow-sm backdrop-blur hover:bg-[var(--kifaru-background)]"
            >
              <ShieldCheck className="h-4 w-4" />
              Review verification
            </Button>
            <Button
              type="button"
              size="lg"
              onClick={openCreate}
              className="h-11 bg-[var(--kifaru-primary)] px-4 text-white shadow-lg shadow-black/10 hover:bg-[var(--kifaru-nature)]"
            >
              <Plus className="h-4 w-4" />
              Add user
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={stats.total} detail={`${stats.verified} verified accounts`} />
        <StatCard icon={CheckCircle2} label="Active" value={stats.active} detail="Can access assigned experiences" tone="nature" />
        <StatCard icon={Ban} label="Inactive" value={stats.inactive} detail="Access currently paused" tone="danger" />
        <StatCard
          icon={Sparkles}
          label="Largest role"
          value={largestRole?.count ?? 0}
          detail={roleLabel(largestRole?.role ?? "external")}
        />
      </div>

      <RoleDistribution roles={stats.byRole} total={stats.total} />

      <div className="sticky top-3 z-20 rounded-xl border border-black/10 bg-white/85 p-4 shadow-[0_14px_40px_rgba(28,28,28,0.07)] backdrop-blur supports-[backdrop-filter]:bg-white/75">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, phone, country, role"
              className="h-11 w-full rounded-lg border border-black/10 bg-[var(--kifaru-surface)] pl-10 pr-3 text-sm text-[var(--kifaru-primary)] outline-none transition duration-200 placeholder:text-[var(--kifaru-body)]/70 hover:border-[var(--kifaru-accent)]/35 focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--kifaru-accent)]/10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <FilterSelect
              label="Role"
              value={roleFilter}
              onChange={(value) => {
                setRoleFilter(value as UserRole | "all");
                setPage(1);
              }}
              options={[
                { value: "all", label: "All roles" },
                ...availableRoles.map((role) => ({ value: role, label: roleLabel(role) })),
              ]}
            />
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value as StatusFilter);
                setPage(1);
              }}
              options={[
                { value: "all", label: "All status" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
                { value: "verified", label: "Verified" },
                { value: "unverified", label: "Unverified" },
              ]}
            />
            <FilterSelect
              label="Sort"
              value={`${sortKey}:${sortDirection}`}
              onChange={(value) => {
                const [key, direction] = value.split(":") as [SortKey, SortDirection];
                setSortKey(key);
                setSortDirection(direction);
              }}
              options={[
                { value: "activity:desc", label: "Recent activity" },
                { value: "created:desc", label: "Newest first" },
                { value: "name:asc", label: "Name A-Z" },
                { value: "role:asc", label: "Role A-Z" },
                { value: "status:asc", label: "Status" },
              ]}
            />
            <Button type="button" variant="outline" size="lg" onClick={resetFilters} className="h-11 border-black/10 bg-white text-[var(--kifaru-body)] shadow-sm hover:text-[var(--kifaru-primary)]">
              Reset
            </Button>
          </div>
        </div>
      </div>

      {error ? <ErrorState message={error} /> : null}

      <div className="hidden overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_20px_55px_rgba(28,28,28,0.06)] lg:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-[var(--kifaru-surface)]/80">
              <SortableHead label="User" active={sortKey === "name"} direction={sortDirection} onClick={() => toggleSort("name")} />
              <SortableHead label="Role" active={sortKey === "role"} direction={sortDirection} onClick={() => toggleSort("role")} />
              <SortableHead label="Status" active={sortKey === "status"} direction={sortDirection} onClick={() => toggleSort("status")} />
              <TableHead>Contact</TableHead>
              <SortableHead label="Created" active={sortKey === "created"} direction={sortDirection} onClick={() => toggleSort("created")} />
              <SortableHead label="Last activity" active={sortKey === "activity"} direction={sortDirection} onClick={() => toggleSort("activity")} />
              <TableHead className="w-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => <SkeletonRow key={index} />)
            ) : pageUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState onReset={resetFilters} />
                </TableCell>
              </TableRow>
            ) : (
              pageUsers.map((user) => (
                <TableRow key={user.id} className="group hover:bg-[var(--kifaru-surface)]/70">
                  <TableCell className="py-4">
                    <UserIdentity user={user} />
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={user.role} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge active={user.is_active} />
                      <VerifiedBadge verified={user.is_verified} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1 text-[12.5px] text-[var(--kifaru-body)]">
                      <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{user.email}</p>
                      {user.phone_number ? <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{user.phone_number}</p> : null}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[var(--kifaru-body)]">{formatDate(user.date_joined)}</TableCell>
                  <TableCell>
                    <p className="text-sm text-[var(--kifaru-primary)]">{activityLabel(user.last_login)}</p>
                    <p className="font-mono text-[11px] text-[var(--kifaru-body)]">{formatDate(user.last_login)}</p>
                  </TableCell>
                  <TableCell className="text-right">
                    <UserActions
                      user={user}
                      onView={setSelectedUser}
                      onEdit={openEdit}
                      onToggleStatus={setConfirmUser}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 lg:hidden">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => <MobileSkeleton key={index} />)
        ) : pageUsers.length === 0 ? (
          <EmptyState onReset={resetFilters} />
        ) : (
          pageUsers.map((user) => (
            <article key={user.id} className="rounded-xl border border-black/10 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[var(--kifaru-accent)]/40 hover:shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <UserIdentity user={user} />
                <UserActions user={user} onView={setSelectedUser} onEdit={openEdit} onToggleStatus={setConfirmUser} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <RoleBadge role={user.role} />
                <StatusBadge active={user.is_active} />
                <VerifiedBadge verified={user.is_verified} />
              </div>
              <div className="mt-4 grid gap-2 text-sm text-[var(--kifaru-body)]">
                <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-[var(--kifaru-accent)]" />{user.email}</p>
                {user.phone_number ? <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-[var(--kifaru-accent)]" />{user.phone_number}</p> : null}
                <p className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-[var(--kifaru-accent)]" />Joined {formatDate(user.date_joined)}</p>
                <p className="flex items-center gap-2"><Activity className="h-4 w-4 text-[var(--kifaru-accent)]" />Last active {activityLabel(user.last_login)}</p>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-xl border border-black/10 bg-white/90 px-4 py-3 text-sm text-[var(--kifaru-body)] shadow-sm backdrop-blur sm:flex-row sm:items-center">
        <p>
          Showing <span className="font-semibold text-[var(--kifaru-primary)]">{pageUsers.length}</span> of{" "}
          <span className="font-semibold text-[var(--kifaru-primary)]">{filteredUsers.length}</span> users
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="font-mono text-xs">Page {currentPage} / {totalPages}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {selectedUser ? <UserDetailsDrawer user={selectedUser} onClose={() => setSelectedUser(null)} onEdit={openEdit} /> : null}
      {editorOpen ? (
        <UserEditor
          user={editingUser}
          form={form}
          roles={availableRoles}
          onChange={setForm}
          onClose={() => {
            setEditorOpen(false);
            setEditingUser(null);
          }}
          onSubmit={handleSubmit}
        />
      ) : null}
      {confirmUser ? (
        <ConfirmStatusDialog
          user={confirmUser}
          onCancel={() => setConfirmUser(null)}
          onConfirm={toggleUserStatus}
        />
      ) : null}
      {toast ? <Toast message={toast} /> : null}
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  tone = "accent",
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  detail: string;
  tone?: "accent" | "nature" | "danger";
}) {
  const toneClass = {
    accent: "bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]",
    nature: "bg-[color:color-mix(in_srgb,var(--kifaru-nature)_12%,white)] text-[var(--kifaru-nature)]",
    danger: "bg-[color:color-mix(in_srgb,var(--kifaru-danger)_10%,white)] text-[var(--kifaru-danger)]",
  }[tone];

  return (
    <article className="rounded-xl border border-black/10 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[var(--kifaru-accent)]/30 hover:shadow-[0_18px_45px_rgba(28,28,28,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--kifaru-body)]">{label}</p>
          <p className="mt-3 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">{value}</p>
        </div>
        <span className={`grid h-10 w-10 place-items-center rounded-lg ${toneClass}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-sm text-[var(--kifaru-body)]">{detail}</p>
    </article>
  );
}

function RoleDistribution({ roles, total }: { roles: { role: UserRole; count: number }[]; total: number }) {
  return (
    <section className="rounded-xl border border-black/10 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Role mix</p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[var(--kifaru-primary)]">Access composition</h2>
        </div>
        <p className="text-sm text-[var(--kifaru-body)]">Generated from existing user roles in this workspace.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-5">
        {roles.map(({ role, count }) => {
          const percent = total === 0 ? 0 : Math.round((count / total) * 100);

          return (
            <article key={role} className="rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-3">
              <div className="mb-3 flex items-center justify-between gap-2">
                <RoleBadge role={role} />
                <span className="font-mono text-xs text-[var(--kifaru-body)]">{percent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-[var(--kifaru-primary)] transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-[var(--kifaru-body)]">
                <span className="font-semibold text-[var(--kifaru-primary)]">{count}</span> account{count === 1 ? "" : "s"}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-w-[150px] flex-1 flex-col gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--kifaru-body)] sm:flex-none">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-lg border border-black/10 bg-white px-3 text-sm font-normal normal-case tracking-normal text-[var(--kifaru-primary)] outline-none transition duration-200 hover:border-[var(--kifaru-accent)]/35 focus:border-[var(--kifaru-accent)] focus:ring-4 focus:ring-[var(--kifaru-accent)]/10"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function UserIdentity({ user }: { user: User }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[linear-gradient(135deg,var(--kifaru-primary),var(--kifaru-nature))] font-serif text-sm font-medium text-white shadow-sm">
        {initials(user)}
      </div>
      <div className="min-w-0">
        <p className="truncate font-serif text-lg font-medium text-[var(--kifaru-primary)]">{fullName(user)}</p>
        <p className="truncate text-[12.5px] text-[var(--kifaru-body)]">{user.country_of_residence ?? "Country not set"}</p>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span className="inline-flex rounded-full border border-[var(--kifaru-accent)]/30 bg-[var(--kifaru-chip)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--kifaru-primary)] shadow-sm">
      {roleLabel(role)}
    </span>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] " +
        (active
          ? "border-[color:color-mix(in_srgb,var(--kifaru-nature)_28%,transparent)] text-[var(--kifaru-nature)]"
          : "border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] text-[var(--kifaru-danger)]")
      }
    >
      <i className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[var(--kifaru-nature)]" : "bg-[var(--kifaru-danger)]"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function VerifiedBadge({ verified }: { verified: boolean }) {
  return (
    <span className="inline-flex rounded-full border border-black/10 bg-transparent px-2.5 py-1 text-[11.5px] text-[var(--kifaru-body)]">
      {verified ? "Verified" : "Unverified"}
    </span>
  );
}

function SortableHead({
  label,
  active,
  direction,
  onClick,
}: {
  label: string;
  active: boolean;
  direction: SortDirection;
  onClick: () => void;
}) {
  return (
    <TableHead>
      <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 transition hover:text-[var(--kifaru-primary)]">
        {label}
        <ArrowUpDown className={`h-3.5 w-3.5 ${active ? "text-[var(--kifaru-accent)]" : "text-slate-400"}`} />
        {active ? <span className="font-mono text-[10px] uppercase">{direction}</span> : null}
      </button>
    </TableHead>
  );
}

function UserActions({
  user,
  onView,
  onEdit,
  onToggleStatus,
}: {
  user: User;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onToggleStatus: (user: User) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="icon" className="border-black/10 bg-white shadow-sm transition group-hover:border-[var(--kifaru-accent)]/35">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>User actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onView(user)}>
          <Eye className="mr-2 h-4 w-4" />
          View details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(user)}>
          <Edit3 className="mr-2 h-4 w-4" />
          Edit user
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onToggleStatus(user)} className={user.is_active ? "text-[var(--kifaru-danger)]" : "text-[var(--kifaru-nature)]"}>
          {user.is_active ? <Ban className="mr-2 h-4 w-4" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
          {user.is_active ? "Deactivate" : "Activate"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserDetailsDrawer({ user, onClose, onEdit }: { user: User; onClose: () => void; onEdit: (user: User) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-sm" role="dialog" aria-modal="true">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close user details" />
      <aside className="relative flex h-full w-full max-w-xl animate-in slide-in-from-right-6 duration-200 flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 z-10 border-b border-black/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(250,247,241,0.92))] p-5 backdrop-blur">
          <div className="flex items-start justify-between gap-4">
            <UserIdentity user={user} />
            <button type="button" onClick={onClose} className="rounded-lg p-2 text-[var(--kifaru-body)] transition hover:bg-[var(--kifaru-surface)]">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <RoleBadge role={user.role} />
            <StatusBadge active={user.is_active} />
            <VerifiedBadge verified={user.is_verified} />
          </div>
        </div>

        <div className="space-y-4 p-5">
          <DetailPanel title="Profile">
            <DetailRow label="Email" value={user.email} />
            <DetailRow label="Phone" value={user.phone_number ?? "Not provided"} />
            <DetailRow label="WhatsApp" value={user.whatsapp_number ?? "Not provided"} />
            <DetailRow label="Language" value={user.preferred_language ?? "Not set"} />
            <DetailRow label="Country" value={user.country_of_residence ?? "Not set"} />
          </DetailPanel>

          <DetailPanel title="Access">
            <DetailRow label="Role" value={roleLabel(user.role)} />
            <DetailRow label="Created" value={formatDateTime(user.date_joined)} />
            <DetailRow label="Last login" value={formatDateTime(user.last_login)} />
            <DetailRow label="Assigned" value={user.assigned_properties.length > 0 ? `${user.assigned_properties.length} properties` : "No assigned properties"} />
          </DetailPanel>

          <DetailPanel title="Preferences">
            {Object.entries(user.special_preferences).length === 0 ? (
              <p className="text-sm text-[var(--kifaru-body)]">No special preferences recorded.</p>
            ) : (
              Object.entries(user.special_preferences).map(([key, value]) => (
                <DetailRow key={key} label={key} value={String(value)} />
              ))
            )}
          </DetailPanel>

          <Button type="button" onClick={() => onEdit(user)} className="h-11 w-full bg-[var(--kifaru-primary)] text-white shadow-lg shadow-black/10 hover:bg-[var(--kifaru-nature)]">
            <Edit3 className="h-4 w-4" />
            Edit user
          </Button>
        </div>
      </aside>
    </div>
  );
}

function UserEditor({
  user,
  form,
  roles,
  onChange,
  onClose,
  onSubmit,
}: {
  user: User | null;
  form: UserForm;
  roles: UserRole[];
  onChange: (form: UserForm) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close user editor" />
      <form onSubmit={onSubmit} className="relative w-full max-w-2xl animate-in fade-in-0 zoom-in-95 duration-200 rounded-xl border border-white/70 bg-white p-5 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-black/10 pb-4">
          <div>
            <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">
              {user ? "Edit access" : "New user"}
            </p>
            <h2 className="font-serif text-2xl font-medium text-[var(--kifaru-primary)]">
              {user ? fullName(user) : "Create user profile"}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[var(--kifaru-body)] transition hover:bg-[var(--kifaru-surface)]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" value={form.first_name} required onChange={(value) => onChange({ ...form, first_name: value })} />
          <Field label="Last name" value={form.last_name} required onChange={(value) => onChange({ ...form, last_name: value })} />
          <Field label="Email" type="email" value={form.email} required onChange={(value) => onChange({ ...form, email: value })} />
          <Field label="Phone" value={form.phone_number ?? ""} onChange={(value) => onChange({ ...form, phone_number: value })} />
          <Field label="WhatsApp" value={form.whatsapp_number ?? ""} onChange={(value) => onChange({ ...form, whatsapp_number: value })} />
          <Field label="Country" value={form.country_of_residence ?? ""} onChange={(value) => onChange({ ...form, country_of_residence: value })} />
          <Field label="Language" value={form.preferred_language ?? ""} onChange={(value) => onChange({ ...form, preferred_language: value })} />
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-[var(--kifaru-primary)]">
            Role
            <select
              value={form.role}
              onChange={(event) => onChange({ ...form, role: event.target.value as UserRole })}
              className="h-11 rounded-lg border border-black/10 bg-white px-3 text-sm font-normal text-[var(--kifaru-primary)] outline-none focus:border-[var(--kifaru-accent)]"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {roleLabel(role)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5 grid gap-3 rounded-xl border border-black/10 bg-[var(--kifaru-surface)] p-4 sm:grid-cols-2">
          <ToggleRow label="Active account" checked={form.is_active} onChange={(checked) => onChange({ ...form, is_active: checked })} />
          <ToggleRow label="Verified account" checked={form.is_verified} onChange={(checked) => onChange({ ...form, is_verified: checked })} />
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="lg" className="bg-[var(--kifaru-primary)] text-white shadow-lg shadow-black/10 hover:bg-[var(--kifaru-nature)]">
            Save user
          </Button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[var(--kifaru-primary)]">
      {label}
      <input
        type={type}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-lg border border-black/10 bg-white px-3 text-sm font-normal text-[var(--kifaru-primary)] outline-none transition duration-200 hover:border-[var(--kifaru-accent)]/35 focus:border-[var(--kifaru-accent)] focus:ring-4 focus:ring-[var(--kifaru-accent)]/10"
      />
    </label>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-black/10 bg-white px-4 py-3 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:border-[var(--kifaru-accent)]/35">
      {label}
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-[var(--kifaru-primary)]" />
    </label>
  );
}

function DetailPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-black/10 bg-[var(--kifaru-surface)] p-4 shadow-sm">
      <h3 className="mb-2 font-serif text-xl font-medium text-[var(--kifaru-primary)]">{title}</h3>
      <div className="divide-y divide-black/10">{children}</div>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <span className="text-[var(--kifaru-body)]">{label}</span>
      <span className="text-right font-medium text-[var(--kifaru-primary)]">{value}</span>
    </div>
  );
}

function ConfirmStatusDialog({ user, onCancel, onConfirm }: { user: User; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true">
      <div className="w-full max-w-md animate-in fade-in-0 zoom-in-95 duration-200 rounded-xl border border-white/70 bg-white p-5 shadow-2xl">
        <div className="flex gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[color:color-mix(in_srgb,var(--kifaru-danger)_10%,white)] text-[var(--kifaru-danger)]">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-serif text-2xl font-medium text-[var(--kifaru-primary)]">
              {user.is_active ? "Deactivate user?" : "Activate user?"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--kifaru-body)]">
              {user.is_active
                ? `${fullName(user)} will lose account access until reactivated.`
                : `${fullName(user)} will regain account access.`}
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" size="lg" onClick={onCancel}>Cancel</Button>
          <Button type="button" size="lg" onClick={onConfirm} className={user.is_active ? "bg-[var(--kifaru-danger)] text-white hover:bg-[var(--kifaru-danger)]/90" : "bg-[var(--kifaru-primary)] text-white hover:bg-[var(--kifaru-nature)]"}>
            {user.is_active ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-black/10 bg-white p-10 text-center shadow-sm">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]">
        <UserRound className="h-7 w-7" />
      </span>
      <h3 className="mt-4 font-serif text-2xl font-medium text-[var(--kifaru-primary)]">No users found</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[var(--kifaru-body)]">
        Try a different search, role, status, or sort option.
      </p>
      <Button type="button" variant="outline" size="lg" onClick={onReset} className="mt-5 border-black/10 bg-white">
        Clear filters
      </Button>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-[color:color-mix(in_srgb,var(--kifaru-danger)_30%,transparent)] bg-white p-4 text-sm text-[var(--kifaru-danger)] shadow-sm">
      {message}
    </div>
  );
}

function SkeletonRow() {
  return (
    <TableRow>
      {Array.from({ length: 7 }).map((_, index) => (
        <TableCell key={index} className="py-4">
          <div className="h-4 w-full animate-pulse rounded bg-[linear-gradient(90deg,#f1f5f9,#ffffff,#f1f5f9)]" />
        </TableCell>
      ))}
    </TableRow>
  );
}

function MobileSkeleton() {
  return (
    <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
      <div className="h-5 w-2/3 animate-pulse rounded bg-slate-100" />
      <div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-100" />
      <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-slate-100" />
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-5 right-5 z-[60] animate-in slide-in-from-bottom-3 fade-in-0 duration-200 rounded-xl border border-white/10 bg-[var(--kifaru-primary)] px-4 py-3 text-sm font-semibold text-white shadow-2xl">
      {message}
    </div>
  );
}
