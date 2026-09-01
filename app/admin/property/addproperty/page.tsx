'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Building2, Check, CreditCard, ImagePlus, MapPin, Save, UserRound } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

const propertyCategories = [
  'retreat',
  'beachfront',
  'urban',
  'coworking',
];

export default function AddPropertyPage() {
  const [whatsappEnabled, setWhatsappEnabled] = React.useState(false);
  const [autoRenewal, setAutoRenewal] = React.useState(true);
  const [backgroundImage, setBackgroundImage] = React.useState<File | null>(null);
  const [galleryImages, setGalleryImages] = React.useState<File[]>([]);
  const backgroundPreviewUrl = React.useMemo(
    () => (backgroundImage ? URL.createObjectURL(backgroundImage) : null),
    [backgroundImage],
  );
  const galleryPreviewUrls = React.useMemo(
    () => galleryImages.map((file) => URL.createObjectURL(file)),
    [galleryImages],
  );

  React.useEffect(() => {
    return () => {
      if (backgroundPreviewUrl) URL.revokeObjectURL(backgroundPreviewUrl);
    };
  }, [backgroundPreviewUrl]);

  React.useEffect(() => {
    return () => {
      galleryPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galleryPreviewUrls]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.success('Property profile created');
  };

  return (
    <div>
      <PageHeader title="Add Property" description="Create a new property profile and set its stay details">
        <Button variant="outline" size="sm">
          <Link href="/admin/property">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Properties
          </Link>
        </Button>
      </PageHeader>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Property Details</CardTitle>
                  <CardDescription>Core property identity and classification</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="property-name">Property Name</Label>
                <Input id="property-name" placeholder="e.g. Whispering Palms Villa" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-slug">Property Slug</Label>
                <Input id="property-slug" placeholder="whispering-palms-villa" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {propertyCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Property Status</Label>
                <Select defaultValue="active">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="nightly-rate">Nightly Rate</Label>
                <Input id="nightly-rate" placeholder="380" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" rows={4} placeholder="Short operational summary for internal review" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ImagePlus className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Property Images</CardTitle>
                  <CardDescription>Upload the background image and gallery images</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="background-image">Background Image</Label>
                <Input
                  id="background-image"
                  name="background_image"
                  type="file"
                  accept="image/*"
                  onChange={(event) => setBackgroundImage(event.target.files?.[0] ?? null)}
                />
                <p className="text-xs text-muted-foreground">
                  {backgroundImage ? backgroundImage.name : 'No background image selected'}
                </p>
                {backgroundPreviewUrl && (
                  <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
                    <Image
                      src={backgroundPreviewUrl}
                      alt="Selected background preview"
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-images">Gallery Images</Label>
                <Input
                  id="property-images"
                  name="property_images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(event) => setGalleryImages(Array.from(event.target.files ?? []))}
                />
                <p className="text-xs text-muted-foreground">
                  {galleryImages.length > 0
                    ? `${galleryImages.length} image${galleryImages.length === 1 ? '' : 's'} selected`
                    : 'No gallery images selected'}
                </p>
              </div>
              {galleryImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:grid-cols-3">
                  {galleryImages.map((file, index) => (
                    <div key={`${file.name}-${file.lastModified}`} className="overflow-hidden rounded-lg border bg-card">
                      <div className="relative aspect-[4/3] bg-muted">
                        <Image
                          src={galleryPreviewUrls[index]}
                          alt={`Selected gallery preview ${index + 1}`}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                        {file.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UserRound className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Property Contact</CardTitle>
                  <CardDescription>Primary reservations and guest contact</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="owner-name">Contact Name</Label>
                <Input id="owner-name" placeholder="Full name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner-email">Email</Label>
                <Input id="owner-email" type="email" placeholder="reservations@kifaru.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner-phone">Phone</Label>
                <Input id="owner-phone" placeholder="+254 700 000 000" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input id="website" placeholder="www.kifaru.com" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Location</CardTitle>
                  <CardDescription>Property address and destination region</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" defaultValue="Kenya" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="Nairobi" required />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" placeholder="Building, street, estate, or town" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="xl:sticky xl:top-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Stay Setup</CardTitle>
                  <CardDescription>Capacity, pricing, and guest options</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>Stay Type</Label>
                <Select defaultValue="short_term">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short_term">Short term</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="guests">Guests</Label>
                  <Input id="guests" type="number" min="0" defaultValue="2" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bedrooms">Bedrooms</Label>
                  <Input id="bedrooms" type="number" min="0" defaultValue="1" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="nightly-price">Nightly Price</Label>
                <Input id="monthly-revenue" type="number" min="0" placeholder="0" />
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-renewal">Instant Booking</Label>
                  <p className="text-xs text-muted-foreground">Allow confirmed bookings automatically</p>
                </div>
                <Switch id="auto-renewal" checked={autoRenewal} onCheckedChange={setAutoRenewal} />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label htmlFor="whatsapp">WhatsApp</Label>
                  <p className="text-xs text-muted-foreground">Enable WhatsApp guest messaging</p>
                </div>
                <Switch id="whatsapp" checked={whatsappEnabled} onCheckedChange={setWhatsappEnabled} />
              </div>

              <Separator />

              <div className="rounded-md border bg-muted/30 p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <Check className="h-4 w-4 text-green-500" />
                  Creation checklist
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <p>Property profile will be created as an internal admin record.</p>
                  <p>Contact receives reservation updates after approval.</p>
                  <p>Pricing setup can be adjusted from property details.</p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" /> Create Property
                </Button>
                <Button type="button" variant="outline">
                  <Link href="/admin/property">Cancel</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
