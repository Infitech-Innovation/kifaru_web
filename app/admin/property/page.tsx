'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { MoreHorizontal, Eye, Edit, Trash2, Download, Upload, Building2 } from 'lucide-react';
// import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/page-header';
import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { propertyDetails } from '@/data/property-details';
import type { Property } from '@/types/property.types';
import { toast } from 'sonner';

export default function PropertyPage() {
  const columns: ColumnDef<Property>[] = [
    {
      id: 'select',
      size: 28,
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={(e) => table.toggleAllPageRowsSelected(!!e.target.checked)}
          className="h-4 w-4 rounded border-border"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={(e) => row.toggleSelected(!!e.target.checked)}
          className="h-4 w-4 rounded border-border"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'name',
      header: 'Property',
      cell: ({ row }) => (
        <Link href={`/admin/property/${row.original.id}`} className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
            {row.original.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="font-medium hover:text-primary">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">{row.original.slug ?? row.original.id}</span>
          </div>
        </Link>
      ),
    },
    {
      id: 'owner',
      accessorKey: 'contacts',
      header: 'Contact',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="text-sm">{row.original.contacts[0]?.name ?? 'Unassigned'}</span>
          <span className="text-xs text-muted-foreground">{row.original.contacts[0]?.email ?? 'No email'}</span>
        </div>
      ),
    },
    {
      accessorKey: 'property_category',
      header: 'Category',
      cell: ({ row }) => <span className="text-sm">{row.original.property_category}</span>,
    },
    {
      accessorKey: 'country',
      header: 'Location',
      cell: ({ row }) => <span className="text-sm">{row.original.location}, {row.original.country}</span>,
    },
    {
      accessorKey: 'price',
      header: 'Rate',
      cell: ({ row }) => <span className="text-sm font-medium">EUR {row.original.price}</span>,
    },
    {
      accessorKey: 'max_guests',
      header: 'Guests',
      cell: ({ row }) => <span className="text-sm font-medium">{row.original.max_guests ?? 0}</span>,
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/admin/property/${row.original.id}`}>
                <Eye className="mr-2 h-4 w-4" /> View Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={() => toast.error('Archive action requires confirmation')}>
              <Trash2 className="mr-2 h-4 w-4" /> Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      enableHiding: false,
    },
  ];

  return (
    <div>
      <PageHeader title="Properties" description="Manage all properties on the platform">
        <Button variant="outline" size="sm" onClick={() => toast.success('Exporting to CSV...')}>
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
        <Button variant="outline" size="sm" onClick={() => toast.success('Exporting to Excel...')}>
          <Upload className="mr-2 h-4 w-4" /> Export Excel
        </Button>
        <Button size="sm">
          <Link href="/admin/property/addproperty">
            <Building2 className="mr-2 h-4 w-4" /> Add Property
          </Link>
        </Button>
      </PageHeader>

      <div className="rounded-xl border bg-card p-4 lg:p-6">
        <DataTable
          columns={columns}
          data={propertyDetails}
          searchKey="name"
          searchPlaceholder="Search properties..."
          pageSize={10}
        />
      </div>
      </div>
  );
}
