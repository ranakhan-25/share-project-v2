"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  BellOff,
  BellRing,
  Calendar,
  Check,
  Globe,
  Loader2,
  MapPin,
  Share2,
  Star,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { showAlert } from "@/lib/swal";
import { useLang } from "@/lib/i18n";
import { getStoredUser } from "@/lib/admin-auth/adminAuthStorage";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import { ImageTintedCard } from "@/components/ui/ImageTintedCard";
import {
  getPublicOrganizationChannel,
  toggleOrganizationBell,
  toggleOrganizationFollow,
  toggleProjectFavoriteApi,
  type OrganizationChannelData,
} from "@/lib/share-project-api";

export default function OrganizationChannelPage() {
  const params = useParams<{ ownerId: string }>();
  const router = useRouter();
  const { t, taka, num } = useLang();

  const [channel, setChannel] = useState<OrganizationChannelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [followBusy, setFollowBusy] = useState(false);
  const [viewer, setViewer] = useState<{ id?: number; role?: string } | null>(null);
  const [favoriteMap, setFavoriteMap] = useState<Record<string, boolean>>({});
  const [favoriteBusyUuid, setFavoriteBusyUuid] = useState<string | null>(null);

  useEffect(() => {
    const user = getStoredUser() as any;
    setViewer(user ? { id: user?.id ? Number(user.id) : undefined, role: String(user?.role || "") } : null);
    const viewerId = user?.id ? Number(user.id) : undefined;
    setLoading(true);
    void getPublicOrganizationChannel(params.ownerId, viewerId)
      .catch(() => null)
      .then(setChannel)
      .finally(() => setLoading(false));
  }, [params.ownerId]);

  const totalShares = useMemo(() => {
    if (!channel?.projects) return 0;
    return channel.projects.reduce((sum: number, p: any) => sum + Number(p.totalShares || 0), 0);
  }, [channel]);

  const categoryTags = useMemo(() => {
    const tags = new Set<string>();
    if (channel?.businessType?.trim()) tags.add(channel.businessType.trim());
    for (const p of channel?.projects || []) {
      const catName = (p as any)?.category?.name;
      if (catName?.trim()) tags.add(catName.trim());
    }
    return Array.from(tags);
  }, [channel]);

  const handleFollow = async () => {
    const user = getStoredUser();
    if (!user) {
      const goLogin = await showAlert.confirm(
        t({ bn: "লগইন প্রয়োজন", en: "Login Required" }),
        t({ bn: "ফলো করতে অনুগ্রহ করে আগে লগইন করুন।", en: "Please log in first to follow." }),
        t({ bn: "লগইন করুন", en: "Go to Login" }),
        "#059669",
      );
      if (goLogin) router.push("/login");
      return;
    }
    setFollowBusy(true);
    try {
      const res = await toggleOrganizationFollow(params.ownerId);
      setChannel((prev) =>
        prev
          ? {
              ...prev,
              isFollowing: res.isFollowing,
              bellEnabled: res.bellEnabled,
              followerCount: res.followerCount,
              bellCount: typeof res.bellCount === "number" ? res.bellCount : prev.bellCount,
            }
          : prev,
      );
      toast.success(
        res.isFollowing
          ? t({ bn: "অর্গানাইজেশন ফলো করা হয়েছে!", en: "Following organization!" })
          : t({ bn: "আনফলো করা হয়েছে", en: "Unfollowed organization" }),
      );
    } catch {
      toast.error("Could not update follow status");
    } finally {
      setFollowBusy(false);
    }
  };

  const handleBell = async () => {
    const user = getStoredUser();
    if (!user) {
      const goLogin = await showAlert.confirm(
        t({ bn: "লগইন প্রয়োজন", en: "Login Required" }),
        t({ bn: "নোটিফিকেশন চালু করতে অনুগ্রহ করে আগে লগইন করুন।", en: "Please log in first to enable notifications." }),
        t({ bn: "লগইন করুন", en: "Go to Login" }),
        "#059669",
      );
      if (goLogin) router.push("/login");
      return;
    }
    if (!channel) return;
    setFollowBusy(true);
    try {
      const nextBell = !channel.bellEnabled;
      const res = await toggleOrganizationBell(params.ownerId, nextBell);
      setChannel((prev) =>
        prev
          ? {
              ...prev,
              isFollowing: res.isFollowing,
              bellEnabled: res.bellEnabled,
              followerCount: typeof res.followerCount === "number" ? res.followerCount : prev.followerCount,
              bellCount: typeof res.bellCount === "number" ? res.bellCount : prev.bellCount,
            }
          : prev,
      );
      toast.success(
        res.bellEnabled
          ? t({ bn: "নোটিফিকেশন বেল চালু করা হয়েছে!", en: "Bell notifications enabled!" })
          : t({ bn: "নোটিফিকেশন বেল বন্ধ করা হয়েছে", en: "Bell notifications muted" }),
      );
    } catch {
      toast.error("Could not update bell status");
    } finally {
      setFollowBusy(false);
    }
  };

  const handleShareProject = async (uuid: string, title: string) => {
    const siteBase = (process.env.NEXT_PUBLIC_SITE_URL || window.location.origin).replace(/\/+$/, "");
    const url = `${siteBase}/projects/${uuid}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled or share unsupported — fall through to clipboard copy
      }
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      toast.success(t({ bn: `"${title}" লিংক কপি হয়েছে!`, en: `Copied link for "${title}"!` }));
    } catch {
      toast.error(t({ bn: "লিংক কপি করা যায়নি", en: "Could not copy link" }));
    }
  };

  const handleToggleFavorite = async (uuid: string, title: string) => {
    const user = getStoredUser();
    if (!user) {
      const goLogin = await showAlert.confirm(
        t({ bn: "লগইন প্রয়োজন", en: "Login Required" }),
        t({ bn: "ফেভারিট / রেটিং করতে অনুগ্রহ করে আগে লগইন করুন।", en: "Please log in first to favorite." }),
        t({ bn: "লগইন করুন", en: "Go to Login" }),
        "#059669",
      );
      if (goLogin) router.push("/login");
      return;
    }
    setFavoriteBusyUuid(uuid);
    try {
      const res = await toggleProjectFavoriteApi(uuid);
      setFavoriteMap((prev) => ({ ...prev, [uuid]: res.favorited }));
      toast.success(
        res.favorited
          ? t({ bn: `"${title}" ফেভারিটে যোগ হয়েছে!`, en: `Added "${title}" to favorites!` })
          : t({ bn: `"${title}" ফেভারিট থেকে সরানো হয়েছে`, en: `Removed "${title}" from favorites` }),
      );
    } catch (err: any) {
      toast.error(err?.message || t({ bn: "ফেভারিট আপডেট করা যায়নি", en: "Could not update favorite" }));
    } finally {
      setFavoriteBusyUuid(null);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 pt-28">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      </main>
    );
  }

  if (!channel) {
    return (
      <main className="min-h-[70vh] bg-slate-50 px-4 pt-28 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Organization Not Found</h1>
        <Link href="/organizations" className="mt-4 inline-block text-sm font-semibold text-emerald-600 hover:underline">
          {t({ bn: "সব অর্গানাইজেশনে ফিরে যান", en: "Back to Organizations" })}
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50/70 pb-20 pt-[68px] sm:pt-[72px] text-slate-900">
      {/* Organization banner */}
      <div className="relative border-b border-emerald-200/60 bg-gradient-to-r from-emerald-50 via-sky-50/80 to-rose-50/80">
        {channel.coverUrl && (
          <img
            src={channel.coverUrl}
            alt={`${channel.organizationName} cover`}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute inset-0 h-full w-full object-cover opacity-15"
          />
        )}

        <div className="relative mx-auto w-full max-w-full px-4 sm:px-8 pt-5 pb-0">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
            <div className="flex items-start gap-4">
              <img
                src={channel.logoUrl || "/image/logo.jpeg"}
                alt={channel.organizationName}
                onError={(e) => {
                  e.currentTarget.src = "/image/logo.jpeg";
                }}
                className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl border border-slate-200 bg-white object-cover shadow-sm"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                  {channel.organizationName}
                </h1>

                {/* Status Dot Pills */}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-white shadow-2xs">
                    <span className="h-2 w-2 rounded-full bg-emerald-200" />
                    {num(channel.publishedCount)} {t({ bn: "টি প্রজেক্ট", en: "Projects" })}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                    <span className="h-2 w-2 rounded-full bg-slate-400" />
                    {num(totalShares)}+ {t({ bn: "মোট শেয়ার", en: "Total Shares" })}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                    <Users className="h-3 w-3 text-slate-500" />
                    {num(channel.followerCount)} {t({ bn: "ফলোয়ার", en: "Followers" })}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-amber-800 border border-amber-200/80">
                    <BellRing className="h-3 w-3 text-amber-600" />
                    {num(channel.bellCount ?? 0)} {t({ bn: "বেল নোটিফিকেশন", en: "Bell Alerts" })}
                  </span>
                </div>

                {/* Category Tags */}
                {categoryTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {categoryTags.map((tag, idx) => {
                      const tagStyles = [
                        "border-indigo-600 bg-indigo-600 text-white shadow-2xs",
                        "border-sky-600 bg-sky-600 text-white shadow-2xs",
                        "border-violet-600 bg-violet-600 text-white shadow-2xs",
                        "border-amber-500 bg-amber-500 text-white shadow-2xs",
                      ];
                      return (
                        <span
                          key={tag}
                          className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold ${tagStyles[idx % tagStyles.length]}`}
                        >
                          {tag}
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-slate-600">
                  {channel.officeAddress && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      {channel.officeAddress}
                    </span>
                  )}
                  {channel.websiteUrl && (
                    <a
                      href={channel.websiteUrl.startsWith("http") ? channel.websiteUrl : `https://${channel.websiteUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5 shrink-0" />
                      {t({ bn: "ওয়েবসাইট", en: "Website" })}
                    </a>
                  )}
                  {channel.socialLink && (
                    <a
                      href={channel.socialLink.startsWith("http") ? channel.socialLink : `https://${channel.socialLink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sky-700 hover:underline"
                    >
                      <Share2 className="h-3.5 w-3.5 shrink-0" />
                      {t({ bn: "সোশ্যাল লিংক", en: "Social Link" })}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Follow + Bell + Admin/Owner Update */}
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
              {viewer && (Number(viewer.id) === Number(channel.ownerId) || viewer.role === "super-admin") && (
                <Link
                  href={Number(viewer.id) === Number(channel.ownerId) ? "/dashboard/owner/profile" : "/admin/dashboard"}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  {t({ bn: "তথ্য আপডেট", en: "Update Info" })}
                </Link>
              )}

              <button
                type="button"
                disabled={followBusy}
                onClick={() => void handleFollow()}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition shadow-xs ${
                  channel.isFollowing
                    ? "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    : "bg-gradient-to-r from-rose-600 to-pink-600 text-white hover:from-rose-700 hover:to-pink-700"
                }`}
              >
                {channel.isFollowing ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    {t({ bn: "ফলো করা হয়েছে", en: "Following" })}
                  </>
                ) : (
                  t({ bn: "+ ফলো করুন", en: "+ Follow" })
                )}
              </button>

              <button
                type="button"
                disabled={followBusy}
                onClick={() => void handleBell()}
                title={
                  channel.bellEnabled
                    ? "Notifications ON (Click to mute)"
                    : "Enable notifications for new projects"
                }
                className={`grid h-10 w-10 place-items-center rounded-xl border transition ${
                  channel.bellEnabled
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {channel.bellEnabled ? (
                  <BellRing className="h-4 w-4" />
                ) : channel.isFollowing ? (
                  <BellOff className="h-4 w-4" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Projects section */}
          <div className="flex items-center gap-6 border-t border-slate-200/70">
            <div className="inline-flex items-center gap-1.5 border-b-2 border-pink-600 py-3.5 text-sm font-bold text-pink-700">
              <span>{t({ bn: "প্রজেক্টসমূহ", en: "Projects" })}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                {num(channel.projects.length)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mx-auto w-full max-w-full px-4 sm:px-8 pt-8">
        {channel.projects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                {t({ bn: "এই অর্গানাইজেশনের কোনো পাবলিশড প্রজেক্ট নেই।", en: "No published projects found for this organization." })}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {channel.projects.map((p: any, idx: number) => {
                  const projectTitle = p.title || p.name || p.projectName || "Project";
                  const imgUrl = p.thumbnailUrl || getProjectDefaultImage(p.category?.name || "");
                  const availableShares = Math.max(0, Number(p.totalShares || 0) - Number(p.soldShares || 0));
                  const deadlineText = p.closingDate || p.maturityDate || "Ongoing";
                  const isFav = Boolean(favoriteMap[p.uuid] ?? p.isFavorited);
                  return (
                    <ImageTintedCard
                      key={p.uuid}
                      imageUrl={imgUrl}
                      seed={p.uuid || idx}
                      className="group flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-lg border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                    >
                      {/* Top Cover Image + Category + Share/Favorite */}
                      <div>
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <Link href={`/projects/${p.uuid}`} className="block h-full w-full">
                            <img
                              src={imgUrl}
                              alt={projectTitle}
                              onError={(e) => {
                                e.currentTarget.src = getProjectDefaultImage(p.category?.name || "");
                              }}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </Link>
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />

                          {p.category?.name && (
                            <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-indigo-600 to-sky-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                              {p.category.name}
                            </span>
                          )}

                          <div className="absolute right-3 top-3 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleShareProject(p.uuid, projectTitle)}
                              aria-label="Share project"
                              title={t({ bn: "শেয়ার করুন", en: "Share project" })}
                              className="grid h-8 w-8 place-items-center rounded-lg bg-white/95 text-slate-700 shadow-xs transition hover:bg-sky-600 hover:text-white"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={favoriteBusyUuid === p.uuid}
                              onClick={() => void handleToggleFavorite(p.uuid, projectTitle)}
                              aria-label="Favorite project"
                              title={t({ bn: "ফেভারিট / স্টার করুন", en: "Favorite / Star project" })}
                              className={`grid h-8 w-8 place-items-center rounded-lg shadow-xs transition ${
                                isFav
                                  ? "bg-amber-400 text-white"
                                  : "bg-white/95 text-slate-700 hover:bg-amber-400 hover:text-white"
                              }`}
                            >
                              {favoriteBusyUuid === p.uuid ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Star className={`h-3.5 w-3.5 ${isFav ? "fill-current" : ""}`} />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Card Body */}
                        <div className="flex flex-1 flex-col bg-white/90 p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="inline-flex max-w-full items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span className="truncate">{p.location || channel.officeAddress || "Bangladesh"}</span>
                              </p>
                              <Link
                                href={`/projects/${p.uuid}`}
                                className="mt-1.5 block line-clamp-2 text-base font-extrabold leading-snug text-slate-900 transition group-hover:text-emerald-700"
                              >
                                {projectTitle}
                              </Link>
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-lg border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white px-2 py-2.5">
                              <p className="text-[10px] font-bold uppercase text-emerald-700">
                                {t({ bn: "শেয়ার", en: "Price" })}
                              </p>
                              <p className="mt-1 truncate text-sm font-extrabold text-emerald-950">
                                {taka(Number(p.sharePrice || 0))}
                              </p>
                            </div>
                            <div className="rounded-lg border border-sky-100 bg-gradient-to-br from-sky-50 to-white px-2 py-2.5">
                              <p className="text-[10px] font-bold uppercase text-sky-700">
                                {t({ bn: "রিটার্ন", en: "Return" })}
                              </p>
                              <p className="mt-1 truncate text-sm font-extrabold text-sky-950">
                                {num(Number(p.expectedReturnPct || 0))}%
                              </p>
                            </div>
                            <div className="rounded-lg border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-2 py-2.5">
                              <p className="text-[10px] font-bold uppercase text-indigo-700">
                                {t({ bn: "এভেইলেবল / মোট", en: "Avail / Total" })}
                              </p>
                              <p className="mt-1 truncate text-sm font-extrabold text-indigo-950">
                                {num(availableShares)} / {num(Number(p.totalShares || 0))}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Footer: Deadline + View Details */}
                      <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 bg-slate-50/80 px-4 py-3 sm:px-5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          {String(deadlineText).slice(0, 10)}
                        </span>
                        <Link
                          href={`/projects/${p.uuid}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs transition hover:from-emerald-700 hover:to-teal-700"
                        >
                          {t({ bn: "বিস্তারিত", en: "Details" })}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </ImageTintedCard>
                  );
                })}
            </div>
        )}
      </div>
    </main>
  );
}
