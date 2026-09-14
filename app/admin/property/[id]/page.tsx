'use client';

import * as React from 'react';
import { Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Star,
  Users,
  Wifi,
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/status-badges';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { propertyDetails } from '@/data/property-details';
import { cn } from '@/lib/utils';

const profileTabs = new Set(['overview', 'pricing', 'gallery', 'contacts']);

const imageSrc = (image: File | string | null) =>
  typeof image === 'string' ? image : null;

const formatImageValue = (image: File | string | null) =>
  typeof image === 'string' ? image : image ? image.name : 'No image';

function PropertyProfilePageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const property =
    propertyDetails.find((item) => String(item.id) === params.id) || propertyDetails[0];
  const requestedTab = searchParams.get('tab') || 'overview';
  const selectedTab = profileTabs.has(requestedTab) ? requestedTab : 'overview';
  const status = property.background_image ? 'active' : 'pending';

  return (
    <div>
      <div className="mb-4">
        <Link href="/admin/property">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Properties
          </Button>
        </Link>
      </div>

      <PageHeader title={property.name} description={property.description}>
        <Button variant="outline" size="sm">
          <Link href={`/admin/property/${property.id}/edit`}>Edit</Link>
        </Button>
        <Button size="sm">
          <Link href={`/admin/property/${property.id}?tab=pricing`}>Manage Pricing</Link>
        </Button>
      </PageHeader>

      <Tabs
        value={selectedTab}
        onValueChange={(tab) => router.push(`/admin/property/${property.id}?tab=${tab}`)}
        className="space-y-6"
      >
        <TabsList className="flex h-auto flex-wrap gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="contacts">Contacts</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
                    {property.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <CardTitle className="text-xl">{property.name}</CardTitle>
                    <div className="mt-1 flex items-center gap-2">
                      <StatusBadge status={status} />
                      <StatusBadge status={property.property_category} />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{property.location}, {property.country}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{property.max_guests ?? 0} guests</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">EUR {property.price} per night</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Wifi className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{property.wifi_password}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {property.check_in_time} check-in, {property.check_out_time} check-out
                  </span>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4 lg:col-span-2">
              {[
                { label: 'Bedrooms', value: property.bedrooms, icon: Users, color: 'text-blue-500' },
                { label: 'Bathrooms', value: property.bathrooms, icon: MapPin, color: 'text-purple-500' },
                { label: 'Images', value: property.property_images.length, icon: ImageIcon, color: 'text-green-500' },
                { label: 'Rating', value: property.average_rating?.toFixed(1) ?? 'N/A', icon: Star, color: 'text-amber-500' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label}>
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-muted', stat.color)}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{stat.label}</p>
                          <p className="text-xl font-bold">{stat.value}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">Stay Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-muted-foreground">Minimum Nights</p>
                      <p className="font-semibold">{property.min_nights}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Prepayment</p>
                      <p className="font-semibold">{property.prepayment_percentage}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Cancellation</p>
                      <p className="font-semibold">{property.cancellation_days} days</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Area</p>
                      <p className="font-semibold">{property.square_meters ?? 0} sqm</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Options</CardTitle>
              <CardDescription>Configured rates for this property</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Accommodation</TableHead>
                    <TableHead>Stay Type</TableHead>
                    <TableHead>Guests</TableHead>
                    <TableHead>Nightly</TableHead>
                    <TableHead>Weekly</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {property.pricing_options.map((option) => (
                    <TableRow key={option.id ?? `${option.accommodation_type}-${option.stay_type}`}>
                      <TableCell className="font-medium">{option.accommodation_type}</TableCell>
                      <TableCell>{option.stay_type}</TableCell>
                      <TableCell>{option.number_of_guests}</TableCell>
                      <TableCell>EUR {option.price_per_night ?? property.price}</TableCell>
                      <TableCell>EUR {option.weekly_price ?? '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gallery" className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {property.property_images.map((image) => (
              <Card key={image.id ?? image.order} className="overflow-hidden">
                <div className="relative aspect-[4/3] bg-muted">
                  {imageSrc(image.image) ? (
                    <Image
                      src={imageSrc(image.image) as string}
                      alt={`${property.name} ${image.category} image`}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold capitalize">{image.category.replace(/_/g, ' ')}</p>
                      <p className="mt-1 truncate text-sm text-muted-foreground">{formatImageValue(image.image)}</p>
                    </div>
                    <StatusBadge status="active" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="contacts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contacts ({property.contacts.length})</CardTitle>
              <CardDescription>People responsible for this property</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {property.contacts.map((contact) => (
                  <div key={contact.id ?? contact.email} className="space-y-2 rounded-xl border p-4">
                    <p className="text-sm font-medium">{contact.name}</p>
                    <p className="text-xs text-muted-foreground">{contact.role}</p>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" /> {contact.email}
                    </p>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" /> {contact.phone}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function PropertyProfilePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading property details…</div>}>
      <PropertyProfilePageContent />
    </Suspense>
  );
}
