import PromoCodesPage from "../../page";

export default async function EditPromoCodePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PromoCodesPage formMode="edit" promoId={id} />;
}
