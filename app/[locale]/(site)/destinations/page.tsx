import { redirect } from "@/src/i18n/navigation";

export default async function DestinationsRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: "/experiences", locale });
}
