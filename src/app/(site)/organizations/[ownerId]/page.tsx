"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellOff,
  BellRing,
  Building2,
  Check,
  Globe,
  Loader2,
  MapPin,
  Share2,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { useLang } from "@/lib/i18n";
import { getStoredUser } from "@/lib/admin-auth/adminAuthStorage";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import {
  getPublicOrganizationChannel,
  toggleOrganizationBell,
  toggleOrganizationFollow,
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

  useEffect(() => {
    const user = getStoredUser() as any;
    setViewer(user ? { id: user?.id ? Number(user.id) : undefined, role: String(user?.role || "") } : null);
    const viewerId = user?.id ? Number(user.id) : undefined;
    setLoading(true);
    void getPublicOrganizationChannel(params.ownerId, viewerId)
      .then((res) => setChannel(res))
      .catch(() => setChannel(null))
      .finally(() => setLoading(false));
  }, [params.ownerId]);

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
          : prev
      );
      toast.success(
        res.isFollowing
          ? t({ bn: "অর্গানাইজেশন ফলো করা হয়েছে!", en: "Following organization!" })
          : t({ bn: "আনফলো করা হয়েছে", en: "Unfollowed organization" })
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
          : prev
      );
      toast.success(
        res.bellEnabled
          ? t({ bn: "নোটিফিকেশন বেল চালু করা হয়েছে!", en: "Bell notifications enabled!" })
          : t({ bn: "নোটিফিকেশন বেল বন্ধ করা হয়েছে", en: "Bell notifications muted" })
      );
    } catch {
      toast.error("Could not update bell status");
    } finally {
      setFollowBusy(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[70vh] bg-slate-50 pt-28 flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      </main>
    );
  }

  if (!channel) {
    return (
      <main className="min-h-[70vh] bg-slate-50 pt-28 text-center px-4">
        <h1 className="text-2xl font-bold text-slate-900">Organization Not Found</h1>
        <Link href="/projects" className="mt-4 inline-block text-sm font-semibold text-emerald-600 hover:underline">
          Back to Projects
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-20 pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <Link
          href="/projects"
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t({ bn: "প্রজেক্টে ফিরে যান", en: "Back to Projects" })}
        </Link>

        {/* YouTube-Style Channel Header */}
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="relative h-44 sm:h-56 w-full bg-gradient-to-r from-emerald-700 via-teal-600 to-slate-900">
            {channel.coverUrl && (
              <img
                src={channel.coverUrl}
                alt={`${channel.organizationName} cover`}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="px-6 pb-6 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <img
                  src={channel.logoUrl || "/image/logo.jpeg"}
                  alt={channel.organizationName}
                  onError={(e) => {
                    e.currentTarget.src = "/image/logo.jpeg";
                  }}
                  className="relative z-10 -mt-14 h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-white bg-white object-cover shadow-lg"
                />
                <div className="pt-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <Building2 className="h-3 w-3" />
                    {channel.businessType || "Organization"}
                  </div>
                  <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {channel.organizationName}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Users className="h-3.5 w-3.5 text-emerald-600" />
                      {num(channel.followerCount)} {t({ bn: "ফলোয়ার", en: "Followers" })}
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">
                      {num(channel.publishedCount)} {t({ bn: "পাবলিশড প্রজেক্ট", en: "Published Projects" })}
                    </span>
                    {channel.officeAddress && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {channel.officeAddress}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Follow, Bell & Owner/Admin Update Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                {viewer && (Number(viewer.id) === Number(channel.ownerId) || viewer.role === "super-admin") && (
                  <Link
                    href={Number(viewer.id) === Number(channel.ownerId) ? "/dashboard/owner/profile" : "/admin/dashboard"}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    {t({ bn: "ব্যানার ও তথ্য আপডেট", en: "Update Banner & Info" })}
                  </Link>
                )}
                <button
                  type="button"
                  disabled={followBusy}
                  onClick={() => void handleFollow()}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition shadow-xs ${
                    channel.isFollowing
                      ? "border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
                      : "bg-slate-900 text-white hover:bg-slate-800"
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
                  className={`grid h-10 w-10 place-items-center rounded-full border transition ${
                    channel.bellEnabled
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {channel.bellEnabled ? (
                    <BellRing className="h-4.5 w-4.5" />
                  ) : channel.isFollowing ? (
                    <BellOff className="h-4.5 w-4.5" />
                  ) : (
                    <Bell className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
            </div>

            {(channel.websiteUrl || channel.socialLink) && (
              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs">
                {channel.websiteUrl && (
                  <a
                    href={channel.websiteUrl.startsWith("http") ? channel.websiteUrl : `https://${channel.websiteUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Globe className="h-3.5 w-3.5 text-emerald-600" />
                    {channel.websiteUrl}
                  </a>
                )}
                {channel.socialLink && (
                  <a
                    href={channel.socialLink.startsWith("http") ? channel.socialLink : `https://${channel.socialLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Share2 className="h-3.5 w-3.5 text-blue-600" />
                    Social Link
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Organization's Published Projects */}
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-extrabold text-slate-900">
            {t({ bn: "পাবলিশড প্রজেক্টসমূহ", en: "Published Projects" })} ({num(channel.projects.length)})
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {channel.projects.map((p: any) => {
              const imgUrl = p.thumbnailUrl || getProjectDefaultImage(p.category?.name || "");
              return (
                <Link
                  key={p.uuid}
                  href={`/projects/${p.uuid}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      src={imgUrl}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.src = getProjectDefaultImage(p.category?.name || "");
                      }}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    {p.category?.name && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-xs">
                        {p.category.name}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {p.location || "Bangladesh"}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition">
                      {p.name}
                    </h3>
                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                      <div>
                        <p className="text-[10px] text-slate-400">Share Price</p>
                        <p className="text-xs font-bold text-slate-900">{taka(Number(p.pricePerShare || 0))}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Return</p>
                        <p className="text-xs font-bold text-emerald-600">{p.expectedAnnualReturn || 0}%</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Shares</p>
                        <p className="text-xs font-bold text-slate-900">{num(Number(p.totalShares || 0))}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-700">
                      <span>View Project Details</span>
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
