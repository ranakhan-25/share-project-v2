import ProjectsClient from "./ProjectsClient";
import type { ShareApiProject } from "@/lib/share-project-api";

export const dynamic = "force-dynamic";

function getServerApiBase(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:5002";
  const clean = configured.replace(/\/realbizpro\/api\/v1\/?$/, "").replace(/\/+$/, "");
  return clean.replace(/^http:\/\/localhost(?=:|$)/i, "http://127.0.0.1");
}

async function fetchJsonSafe(url: string) {
  try {
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function ProjectsPage() {
  const base = getServerApiBase();
  const root = `${base}/realbizpro/api/v1/share-project`;

  const [projectsPayload, categoriesPayload, settingsPayload] = await Promise.all([
    fetchJsonSafe(`${root}/public/projects?page=1&limit=100`),
    fetchJsonSafe(`${root}/public/categories`),
    fetchJsonSafe(`${root}/public/site-settings`),
  ]);

  const rawProjRoot = projectsPayload?.data ?? projectsPayload;
  const initialProjects: ShareApiProject[] = Array.isArray(rawProjRoot?.data)
    ? rawProjRoot.data
    : Array.isArray(rawProjRoot)
      ? rawProjRoot
      : [];
  const initialTotal = Number(
    rawProjRoot?.meta?.total ?? projectsPayload?.meta?.total ?? initialProjects.length,
  );

  const rawCats = categoriesPayload?.data ?? categoriesPayload;
  const initialCategories = Array.isArray(rawCats) ? rawCats : [];

  const settings = settingsPayload?.data ?? settingsPayload ?? {};
  const initialBannerSlides =
    Array.isArray(settings?.heroSliderImages) && settings.heroSliderImages.length > 0
      ? settings.heroSliderImages.slice(0, 5)
      : [settings?.projectsBannerImageUrl || settings?.heroImageUrl || "/image/images1.jpg"];

  return (
    <ProjectsClient
      initialProjects={initialProjects}
      initialTotal={initialTotal}
      initialCategories={initialCategories}
      initialBannerSlides={initialBannerSlides}
    />
  );
}
