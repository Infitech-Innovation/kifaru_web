import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Bath,
  BedDouble,
  CalendarDays,
  Clock,
  DollarSign,
  Edit,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { propertyDetails, getPropertyReviews } from "@/data/property-details";
import { AdminPageHeader, BackToProperties, PropertyStatusBadge, PropertyTypeBadge } from "@/features/admin/property/property-admin-ui";
import { ACCOMMODATION_TYPES, FEATURE_TYPES, GUEST_TYPES, IMAGE_CATEGORIES, STAY_TYPES } from "@/types/category";

const getLabel = <T extends string>(items: { value: T; label: string }[], value: T) =>
  items.find((item) => item.value === value)?.label ?? value;

export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = propertyDetails.find((item) => String(item.id) === id);

  if (!property) notFound();

  const reviews = getPropertyReviews(property.id);
  const status = property.id % 5 === 2 ? "Draft" : property.id % 7 === 1 ? "Archived" : "Published";

  return (
    <section>
      <div className="mb-4">
        <BackToProperties />
      </div>

      <AdminPageHeader title={property.name} description={property.tagline}>
        <Link href={`/admin/property/${property.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </Link>
        <Link href={`/property/${property.slug}`} className={buttonVariants({ size: "sm" })}>
          View Public Page
        </Link>
      </AdminPageHeader>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="flex h-auto flex-wrap gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="media">Media</TabsTrigger>
          <TabsTrigger value="contacts">Contacts</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-lg bg-[var(--kifaru-surface)]">
                  <Image
                    src={String(property.background_image ?? "/images/nyali.webp")}
                    alt={property.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 360px"
                    className="object-cover"
                    priority
                  />
                </div>
                <CardTitle className="text-xl">{property.name}</CardTitle>
                <div className="flex flex-wrap gap-2 pt-2">
                  <PropertyStatusBadge status={status} />
                  <PropertyTypeBadge value={property.property_category} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Info icon={MapPin} label="Location" value={`${property.location}, ${property.country}`} />
                <Info icon={DollarSign} label="Nightly" value={`USD ${property.price}`} />
                <Info icon={CalendarDays} label="Minimum Stay" value={`${property.min_nights} nights`} />
                <Info icon={Clock} label="Check-in" value={property.check_in_time} />
                <Info icon={Clock} label="Check-out" value={property.check_out_time} />
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4 lg:col-span-2">
              <Stat label="Bedrooms" value={property.bedrooms} icon={BedDouble} />
              <Stat label="Bathrooms" value={property.bathrooms} icon={Bath} />
              <Stat label="Max Guests" value={property.max_guests ?? 0} icon={Users} />
              <Stat label="Average Rating" value={property.average_rating?.toFixed(1) ?? "New"} icon={CalendarDays} />

              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle>Listing Summary</CardTitle>
                  <CardDescription>Guest-facing positioning and destination context</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm leading-6 text-[var(--kifaru-body)]">
                  <p>{property.description}</p>
                  <p>{property.location_description}</p>
                </CardContent>
              </Card>

              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle>Guest Reviews</CardTitle>
                  <CardDescription>Recent public feedback for this property</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-3">
                  {reviews.map((review) => (
                    <div key={review.id} className="rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-4">
                      <p className="text-sm font-semibold text-[var(--kifaru-primary)]">{review.reviewer_name}</p>
                      <p className="mt-1 text-xs text-[var(--kifaru-body)]">{review.country} - {review.rating}/5</p>
                      <p className="mt-3 text-sm leading-5 text-[var(--kifaru-body)]">{review.comment}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Options</CardTitle>
              <CardDescription>Accommodation, guest type, stay type, and meal inclusions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {property.pricing_options.map((option) => (
                  <div key={option.id} className="rounded-lg border border-black/10 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <PropertyStatusBadge status="Published" />
                      <span className="text-sm font-semibold">{getLabel(ACCOMMODATION_TYPES, option.accommodation_type)}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <Detail label="Guest Type" value={getLabel(GUEST_TYPES, option.guest_type)} />
                      <Detail label="Stay Type" value={getLabel(STAY_TYPES, option.stay_type)} />
                      <Detail label="Guests" value={String(option.number_of_guests)} />
                      <Detail label="Min Nights" value={String(option.min_nights)} />
                      <Detail label="Nightly" value={`USD ${option.price_per_night}`} />
                      <Detail label="Weekly" value={`USD ${option.weekly_price}`} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="media" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Property Images</CardTitle>
              <CardDescription>Images grouped by the shared image category types</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {property.property_images.map((image) => (
                <figure key={image.id} className="overflow-hidden rounded-lg border border-black/10 bg-white">
                  <div className="relative aspect-[4/3]">
                    <Image src={String(image.image)} alt="" fill sizes="(max-width: 1024px) 50vw, 300px" className="object-cover" />
                  </div>
                  <figcaption className="flex items-center justify-between px-3 py-2 text-sm">
                    <span>{getLabel(IMAGE_CATEGORIES, image.category)}</span>
                    <span className="text-xs text-[var(--kifaru-body)]">#{image.order}</span>
                  </figcaption>
                </figure>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contacts" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {property.contacts.map((contact) => (
              <Card key={contact.id}>
                <CardHeader>
                  <CardTitle>{contact.name}</CardTitle>
                  <CardDescription>{contact.role}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Info icon={Mail} label="Email" value={contact.email} />
                  <Info icon={Phone} label="Phone" value={contact.phone} />
                  <Info icon={Phone} label="WhatsApp" value={contact.whatsapp} />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="operations" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Booking Rules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Detail label="Prepayment" value={`${property.prepayment_percentage}%`} />
                <Detail label="Cancellation Window" value={`${property.cancellation_days} days`} />
                <Detail label="Wi-Fi" value={property.wifi_password} />
              </CardContent>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Features</CardTitle>
                <CardDescription>Feature types come from the shared property taxonomy</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-3">
                {property.features.map((feature) => (
                  <div key={feature.id} className="rounded-lg border border-black/10 p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--kifaru-accent)]">
                      {getLabel(FEATURE_TYPES, feature.feature_type)}
                    </p>
                    <p className="mt-2 text-sm font-semibold">{feature.name}</p>
                    <p className="mt-1 text-sm leading-5 text-[var(--kifaru-body)]">{feature.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Icon className="h-4 w-4 text-[var(--kifaru-body)]" />
      <span className="text-[var(--kifaru-body)]">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof BedDouble; label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--kifaru-chip)]/70 text-[var(--kifaru-primary)]">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-[var(--kifaru-body)]">{label}</p>
            <p className="text-xl font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--kifaru-body)]">{label}</p>
      <p className="mt-1 font-semibold text-[var(--kifaru-primary)]">{value}</p>
    </div>
  );
}
