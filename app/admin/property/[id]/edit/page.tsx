'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { ArrowLeft, Building2, ImagePlus, MapPin, Save, UserRound } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { propertyDetails } from '@/data/property-details';
import { toast } from 'sonner';

const propertyCategories = [
  'retreat',
  'beachfront',
  'urban',
  'coworking',
];

const formatImageValue = (image: File | string | null) =>
  typeof image === 'string' ? image : image ? image.name : 'No image';

export default function EditPropertyPage() {
  const params = useParams();
  const property = propertyDetails.find((item) => String(item.id) === params.id) || propertyDetails[0];
  const contact = property.contacts[0];
  const [backgroundImage, setBackgroundImage] = React.useState<File | null>(null);
  const [galleryImages, setGalleryImages] = React.useState<File[]>([]);
  const currentBackgroundImage =
    typeof property.background_image === 'string' ? property.background_image : null;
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
    toast.success(`${property.name} updated`);
  };

  return (
    <div>
      <PageHeader title={`Edit ${property.name}`} description="Update property profile, contact, and stay details">
        <Button variant="outline" size="sm">
          <Link href={`/admin/property/${property.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Profile
          </Link>
        </Button>
      </PageHeader>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base">Property Details</CardTitle>
                <CardDescription>Property identity and platform status</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="property-name">Property Name</Label>
              <Input id="property-name" defaultValue={property.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="property-slug">Property Slug</Label>
              <Input id="property-slug" defaultValue={property.slug ?? String(property.id)} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select defaultValue={property.property_category}>
                <SelectTrigger>
                  <SelectValue />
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
              <Select defaultValue={property.background_image ? 'active' : 'pending'}>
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
              <Input id="nightly-rate" defaultValue={property.price} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" rows={4} defaultValue={property.description} />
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
                <CardDescription>Replace the background image or add multiple gallery images</CardDescription>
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
              <p className="truncate text-xs text-muted-foreground">
                {backgroundImage
                  ? backgroundImage.name
                  : `Current: ${formatImageValue(property.background_image)}`}
              </p>
              {(backgroundPreviewUrl || currentBackgroundImage) && (
                <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
                  <Image
                    src={backgroundPreviewUrl ?? currentBackgroundImage ?? ''}
                    alt="Background image preview"
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                    unoptimized={Boolean(backgroundPreviewUrl)}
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
                  ? `${galleryImages.length} new image${galleryImages.length === 1 ? '' : 's'} selected`
                  : `${property.property_images.length} current gallery images`}
              </p>
            </div>
            {(galleryImages.length > 0 || property.property_images.length > 0) && (
              <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:grid-cols-3">
                {galleryImages.length > 0
                  ? galleryImages.map((file, index) => (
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
                    ))
                  : property.property_images.map((image) => (
                      <div key={image.id ?? image.order} className="overflow-hidden rounded-lg border bg-card">
                        {typeof image.image === 'string' ? (
                          <div className="relative aspect-[4/3] bg-muted">
                          <Image
                            src={image.image}
                            alt={`${property.name} ${image.category} preview`}
                            fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                            className="object-cover"
                          />
                          </div>
                        ) : (
                          <div className="flex aspect-[4/3] items-center justify-center bg-muted text-xs text-muted-foreground">
                            No preview
                          </div>
                        )}
                        <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                          {formatImageValue(image.image)}
                        </p>
                      </div>
                    ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UserRound className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">Property Contact</CardTitle>
                  <CardDescription>Primary admin details</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="owner">Contact Name</Label>
                <Input id="owner" defaultValue={contact?.name ?? ''} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue={contact?.email ?? ''} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" defaultValue={contact?.phone ?? ''} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input id="website" defaultValue={property.slug ? `/property/${property.slug}` : ''} />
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
                  <CardDescription>Operating address and region</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" defaultValue={property.country} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" defaultValue={property.location} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" defaultValue={property.location_description} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" type="button">
            <Link href={`/admin/property/${property.id}`}>Cancel</Link>
          </Button>
          <Button type="submit">
            <Save className="mr-2 h-4 w-4" /> Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
