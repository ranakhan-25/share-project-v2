"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  BellOff,
  BellRing,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  Layers,
  Loader2,
  MapPin,
  Share2,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { useLang } from "@/lib/i18n";
import { getStoredUser } from "@/lib/admin-auth/adminAuthStorage";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import {
  getPublicOrganizationChannel,
  getPublicTopOrganizations,
  toggleOrganizationBell,
  toggleOrganizationFollow,
  type OrganizationChannelData,
  type TopOrganizationSummary,
} from "@/lib/share-project-api";

export default function OrganizationChannelPage() {
  const params = useParams<{ ownerId: string }>();
  const router = useRouter();
  const { t, taka, num } = useLang();

  const [channel, setChannel] = useState<OrganizationChannelData | null>(null);
  const [allOrgs, setAllOrgs] = useState<TopOrganizationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [followBusy, setFollowBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<"insight" | "projects">("insight");
  const [viewer, setViewer] = useState<{ id?: number; role?: string } | null>(null);

  useEffect(() => {
    const user = getStoredUser() as any;
    setViewer(user ? { id: user?.id ? Number(user.id) : undefined, role: String(user?.role || "") } : null);
    const viewerId = user?.id ? Number(user.id) : undefined;
    setLoading(true);
    void Promise.all([
      getPublicOrganizationChannel(params.ownerId, viewerId).catch(() => null),
      getPublicTopOrganizations().catch(() => []),
    ])
      .then(([res, orgs]) => {
        setChannel(res);
        setAllOrgs(Array.isArray(orgs) ? orgs : []);
      })
      .finally(() => setLoading(false));
  }, [params.ownerId]);

  const { prevOrgId, nextOrgId } = useMemo(() => {
    if (allOrgs.length <= 1) return { prevOrgId: null, nextOrgId: null };
    const idx = allOrgs.findIndex((o) => String(o.ownerId) === String(params.ownerId));
    if (idx === -1) return { prevOrgId: null, nextOrgId: null };
    const prev = allOrgs[(idx - 1 + allOrgs.length) % allOrgs.length];
    const next = allOrgs[(idx + 1) % allOrgs.length];
    return { prevOrgId: prev.ownerId, nextOrgId: next.ownerId };
  }, [allOrgs, params.ownerId]);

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
      toast.error(t({ bn: "ফলো করতে অনুগ্রহ করে আগে লগইন করুন", en: "Please log in first to follow" }));
      router.push("/login");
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
      toast.error(t({ bn: "নোটিফিকেশন চালু করতে লগইন করুন", en: "Please log in first" }));
      router.push("/login");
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

  const handleShareProject = (uuid: string, title: string) => {
    const url = `${window.location.origin}/projects/${uuid}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(url);
      toast.success(t({ bn: `"${title}" লিংক কপি হয়েছে!`, en: `Copied link for "${title}"!` }));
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
      {/* Top Vibrant Soft Gradient Banner + Left/Right Org Switch Arrows */}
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

        {prevOrgId && (
          <button
            type="button"
            onClick={() => router.push(`/organizations/${prevOrgId}`)}
            aria-label="Previous organization"
            className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-10 hidden sm:grid h-10 w-10 place-items-center rounded-full bg-slate-700/75 text-white shadow-sm transition hover:bg-slate-900"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {nextOrgId && (
          <button
            type="button"
            onClick={() => router.push(`/organizations/${nextOrgId}`)}
            aria-label="Next organization"
            className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-10 hidden sm:grid h-10 w-10 place-items-center rounded-full bg-slate-700/75 text-white shadow-sm transition hover:bg-slate-900"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        <div className="relative mx-auto max-w-6xl px-4 sm:px-12 pt-5 pb-0">
          <Link
            href="/organizations"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t({ bn: "সব অর্গানাইজেশন", en: "All Organizations" })}
          </Link>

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
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 ring-1 ring-emerald-200/80">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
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
                </div>

                {/* Category Tags */}
                {categoryTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {categoryTags.map((tag, idx) => {
                      const tagStyles = [
                        "border-emerald-200 bg-emerald-50/90 text-emerald-700",
                        "border-sky-200 bg-sky-50/90 text-sky-700",
                        "border-indigo-200 bg-indigo-50/90 text-indigo-700",
                        "border-amber-200 bg-amber-50/90 text-amber-700",
                      ];
                      return (
                        <span
                          key={tag}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tagStyles[idx % tagStyles.length]}`}
                        >
                          {tag}
                        </span>
                      );
                    })}
                  </div>
                )}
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

          {/* Tab Navigation: Organization Insight | Projects */}
          <div className="flex items-center gap-6 border-t border-slate-200/70">
            <button
              type="button"
              onClick={() => setActiveTab("insight")}
              className={`border-b-2 py-3.5 text-sm font-bold transition ${
                activeTab === "insight"
                  ? "border-pink-600 text-pink-700"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              {t({ bn: "প্রতিষ্ঠান পরিচিতি", en: "Organization Insight" })}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className={`inline-flex items-center gap-1.5 border-b-2 py-3.5 text-sm font-bold transition ${
                activeTab === "projects"
                  ? "border-pink-600 text-pink-700"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <span>{t({ bn: "প্রজেক্টসমূহ", en: "Projects" })}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                {num(channel.projects.length)}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mx-auto max-w-6xl px-4 sm:px-12 pt-8">
        {activeTab === "insight" ? (
          <div className="space-y-6">
            {/* Colorized Key Metrics */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-white p-5 shadow-2xs transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-emerald-700">
                    {t({ bn: "পাবলিশড প্রজেক্ট", en: "Published Projects" })}
                  </p>
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Layers className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                  {num(channel.publishedCount)}
                </p>
              </div>

              <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/90 via-white to-white p-5 shadow-2xs transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-sky-700">
                    {t({ bn: "মোট শেয়ার সংখ্যা", en: "Total Shares Offered" })}
                  </p>
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-100 text-sky-700">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-sky-950">
                  {num(totalShares)}
                </p>
              </div>

              <div className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/90 via-white to-white p-5 shadow-2xs transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-rose-700">
                    {t({ bn: "মোট ফলোয়ার", en: "Total Followers" })}
                  </p>
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-100 text-rose-700">
                    <Users className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-rose-950">
                  {num(channel.followerCount)}
                </p>
              </div>

              <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 via-white to-white p-5 shadow-2xs transition hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-indigo-700">
                    {t({ bn: "ইন্ডাস্ট্রি / ধরন", en: "Business Type" })}
                  </p>
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-100 text-indigo-700">
                    <Building2 className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 truncate text-base font-extrabold text-indigo-950">
                  {channel.businessType || t({ bn: "শেয়ার প্রজেক্ট", en: "Share Project" })}
                </p>
              </div>
            </div>

            {/* Colorized Organization Details Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
              <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-sky-500 to-pink-500" />
              <div className="space-y-5 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs">
                      <Building2 className="h-4.5 w-4.5" />
                    </span>
                    <h2 className="text-base font-extrabold text-slate-900">
                      {t({ bn: "অর্গানাইজেশন বিস্তারিত", en: "Organization Overview" })}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("projects")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:from-emerald-700 hover:to-teal-700"
                  >
                    {t({ bn: "সব প্রজেক্ট দেখুন", en: "View All Projects" })} ({num(channel.projects.length)})
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/45 p-4">
                    <p className="font-bold uppercase tracking-wider text-emerald-700">
                      {t({ bn: "অফিস ঠিকানা", en: "Office Address" })}
                    </p>
                    <p className="mt-2 flex items-start gap-2 text-sm font-semibold text-slate-800">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{channel.officeAddress || t({ bn: "বাংলাদেশ", en: "Bangladesh" })}</span>
                    </p>
                  </div>

                  <div className="rounded-xl border border-sky-100 bg-sky-50/45 p-4">
                    <p className="font-bold uppercase tracking-wider text-sky-700">
                      {t({ bn: "ওয়েবসাইট ও সোশ্যাল লিংক", en: "Website & Social" })}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {channel.websiteUrl ? (
                        <a
                          href={channel.websiteUrl.startsWith("http") ? channel.websiteUrl : `https://${channel.websiteUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50"
                        >
                          <Globe className="h-3.5 w-3.5 text-emerald-600" />
                          {channel.websiteUrl}
                        </a>
                      ) : (
                        <span className="text-slate-500">{t({ bn: "ওয়েবসাইট দেওয়া হয়নি", en: "No website listed" })}</span>
                      )}
                      {channel.socialLink && (
                        <a
                          href={channel.socialLink.startsWith("http") ? channel.socialLink : `https://${channel.socialLink}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50"
                        >
                          <Share2 className="h-3.5 w-3.5 text-sky-600" />
                          Social Link
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Projects Tab — Horizontal Cards matching Screenshot 3 */
          <div className="space-y-4">
            {channel.projects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                {t({ bn: "এই অর্গানাইজেশনের কোনো পাবলিশড প্রজেক্ট নেই।", en: "No published projects found for this organization." })}
              </div>
            ) : (
              channel.projects.map((p: any) => {
                const imgUrl = p.thumbnailUrl || getProjectDefaultImage(p.category?.name || "");
                const availableShares = Math.max(0, Number(p.totalShares || 0) - Number(p.soldShares || 0));
                const deadlineText = p.closingDate || p.maturityDate || "Ongoing";
                return (
                  <div
                    key={p.uuid}
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-md"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Left: Logo/Thumbnail + Title + Org */}
                      <div className="flex items-start gap-4">
                        <img
                          src={imgUrl}
                          alt={p.title}
                          onError={(e) => {
                            e.currentTarget.src = getProjectDefaultImage(p.category?.name || "");
                          }}
                          className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 object-cover"
                        />
                        <div>
                          <Link
                            href={`/projects/${p.uuid}`}
                            className="text-base font-extrabold text-[#184b8c] hover:underline"
                          >
                            {p.title}
                          </Link>
                          <p className="mt-0.5 text-xs font-semibold text-slate-600">
                            {channel.organizationName}
                          </p>
                        </div>
                      </div>

                      {/* Right: Location + Spec Pills */}
                      <div className="flex flex-col sm:items-end gap-2">
                        <p className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {p.location || channel.officeAddress || "Bangladesh"}
                        </p>
                        <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600">
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                            <Layers className="h-3 w-3 text-emerald-600" />
                            {taka(Number(p.sharePrice || 0))} / {t({ bn: "শেয়ার", en: "share" })}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                            <TrendingUp className="h-3 w-3 text-sky-600" />
                            {num(Number(p.expectedReturnPct || 0))}% {t({ bn: "রিটার্ন", en: "Return" })}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                            {num(availableShares)} {t({ bn: "শেয়ার বাকি", en: "Shares Left" })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Row: Deadline + Share/Star */}
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {t({ bn: "সময়সীমা:", en: "Deadline:" })} {String(deadlineText).slice(0, 10)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleShareProject(p.uuid, p.title)}
                          aria-label="Share project"
                          className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/projects/${p.uuid}`}
                          aria-label="View project"
                          className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </main>
  );
}
