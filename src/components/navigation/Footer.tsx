import { getNavigationData } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { FooterClient } from "@/components/navigation/FooterClient";

export function Footer() {
  const nav = getNavigationData();
  const currentYear = siteConfig.organization.foundingYear;

  const categories = nav.activeCategories.map((group) => ({
    id: group.category.id,
    name: group.category.name,
    slug: group.category.slug,
  }));

  return (
    <FooterClient
      siteName={siteConfig.name}
      legalName={siteConfig.organization.legalName}
      supportEmail={siteConfig.supportEmail}
      currentYear={currentYear}
      categories={categories}
      infoLinks={nav.footerInfoLinks}
      legalLinks={nav.footerLegalLinks}
    />
  );
}
