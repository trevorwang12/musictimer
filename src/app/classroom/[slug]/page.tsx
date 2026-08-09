import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClassroomDurationPage } from "@/components/classroom-duration-page";
import { CLASSROOM_PAGES, getClassroomPage } from "@/lib/classroom-registry";
import { SITE_URL } from "@/lib/constants";

interface ClassroomPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CLASSROOM_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: ClassroomPageProps): Promise<Metadata> {
  const { slug } = await params;
  const config = getClassroomPage(slug);
  if (!config) return { title: "Classroom Timer Not Found", robots: { index: false, follow: false } };
  const pageUrl = `${SITE_URL}${config.path}`;
  const imageUrl = `${SITE_URL}/api/og?m=${config.minutes}&mode=classroom`;
  return {
    title: config.title,
    description: config.metaDescription,
    keywords: config.keywords.join(", "),
    category: "Education",
    alternates: { canonical: pageUrl },
    openGraph: { title: config.title, description: config.metaDescription, url: pageUrl, siteName: "Timer with Music", type: "website", locale: "en_US", images: [{ url: imageUrl, width: 1200, height: 630, alt: config.title }] },
    twitter: { card: "summary_large_image", title: config.title, description: config.metaDescription, images: [imageUrl] },
  };
}

export default async function ClassroomMinutePage({ params }: ClassroomPageProps) {
  const { slug } = await params;
  const config = getClassroomPage(slug);
  if (!config) notFound();
  return <ClassroomDurationPage config={config} />;
}
