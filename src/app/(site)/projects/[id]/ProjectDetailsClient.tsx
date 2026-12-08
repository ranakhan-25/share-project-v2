"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  Lock,
  LogIn,
  MapPin,
  Minus,
  Plus,
  User,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useLang } from "@/lib/i18n";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import {
  checkInvestorAccount,
  getProjectFavoriteStatusApi,
  getPublicProject,
  recordPublicProjectView,
  requestPublicInvestment,
  toggleProjectFavoriteApi,
} from "@/lib/share-project-api";
import { stripLegacyEntityBlock } from "@/components/projects/ProjectSubmissionForm";
import { getStoredUser } from "@/lib/admin-auth/adminAuthStorage";
import { showAlert } from "@/lib/swal";

interface ProjectDoc {
  title: string;
  url: string;
  fileType?: string;
}

export default function ProjectDetailsClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { t, taka, num, lang } = useLang();

  const [project, setProject] = useState<{
    id: string;
    name: { bn: string; en: string };
    location: { bn: string; en: string };
    category: { bn: string; en: string };
    status: string;
    image: string;
    images: string[];
    pricePerShare: number;
    totalShares: number;
    soldShares: number;
    returnRate: number;
    duration: { bn: string; en: string };
    description: { bn: string; en: string };
    documents: ProjectDoc[];
  } | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const thumbTrackRef = useRef<HTMLDivElement | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [investmentError, setInvestmentError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Requirement 2: Investor Type dropdown (INDIVIDUAL vs ORGANIZATION) & fields without password
  const [investorType, setInvestorType] = useState<
    "INDIVIDUAL" | "ORGANIZATION"
  >("INDIVIDUAL");
  const [individualForm, setIndividualForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [orgForm, setOrgForm] = useState({
    organizationName: "",
    organizationLocation: "",
    email: "",
    officePhone: "",
    representativeName: "",
    organizationDesignation: "",
    representativePhone: "",
    tradeLicenseNumber: "",
  });

  // Requirement 4: Post-investment modal with 2 buttons
  const [showModal, setShowModal] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    code?: string;
    projectName?: string;
    quantity?: number;
    totalAmount?: number;
  } | null>(null);

  const [favorited, setFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<any>(null);
  const [previewDoc, setPreviewDoc] = useState<ProjectDoc | null>(null);
  const [projectMeta, setProjectMeta] = useState<{
    ownerId?: number;
    userType?: string;
    companyName?: string;
    approxSizeSqFt?: number;
    perSqFtRate?: number;
    totalApproxCost?: number;
  }>({});
  const available = project
    ? Math.max(0, project.totalShares - project.soldShares)
    : 0;

  // Project video, if any, arrives as a document titled "Project Video"
  // (the backend stores an uploaded project video in documents, with a
  // video MIME type). No video field exists on the project itself, and no
  // fake or placeholder video is used — without such a document nothing renders.
  const projectVideoDoc = project?.documents.find(
    (doc) =>
      doc.title === "Project Video" ||
      (doc.fileType || "").toLowerCase().startsWith("video/") ||
      /\.(mp4|webm|mov|m4v)(\?|$)/i.test(doc.url),
  );
  // Dates are display-only: in Bengali mode show Bengali digits + Bengali
  // month (e.g. ৫ ডিসেম্বর, ২০২৬), in English mode 5 December, 2026.
  // The underlying date values are never changed.
  const formatDisplayDate = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  };

  const total = project ? project.pricePerShare * quantity : 0;
  const fee = Math.round(total * 0.01);

  useEffect(() => {
    void getPublicProject(params.id)
      .then((row: any) => {
        const rawDocs = row.documents || [];
        const apiBase =
          process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5002";
        const parsedDocs: ProjectDoc[] = rawDocs.map((doc: any) => {
          if (typeof doc === "string") {
            const u = doc.startsWith("/") ? `${apiBase}${doc}` : doc;
            return { title: doc.split("/").pop() || "Document", url: u };
          }
          const rawUrl = String(doc.url || "#");
          return {
            title: doc.title || "Project Document",
            url: rawUrl.startsWith("/") ? `${apiBase}${rawUrl}` : rawUrl,
            fileType: doc.fileType || "PDF",
          };
        });

        setProjectMeta({
          ownerId: row.ownerId ? Number(row.ownerId) : undefined,
          userType: row.userType || "",
          companyName: row.companyName || "",
          approxSizeSqFt: Number(row.approxSizeSqFt || 0),
          perSqFtRate: Number(row.perSqFtRate || 0),
          totalApproxCost: Number(row.totalApproxCost || 0),
        });

        const rawThumb = String(row.thumbnailUrl || "");
        const resolvedThumb = rawThumb.startsWith("/")
          ? `${apiBase}${rawThumb}`
          : rawThumb;

        const fallbackImg = getProjectDefaultImage(row.category?.name);
        const galleryList: string[] = [];
        if (resolvedThumb) galleryList.push(resolvedThumb);
        if (Array.isArray(row.images)) {
          for (const im of row.images as any[]) {
            const raw = typeof im === "string" ? im : im?.url || "";
            if (typeof raw === "string" && raw.trim()) {
              const resolved = raw.trim().startsWith("/")
                ? `${apiBase}${raw.trim()}`
                : raw.trim();
              if (!galleryList.includes(resolved)) {
                galleryList.push(resolved);
              }
            }
          }
        }
        if (galleryList.length === 0) galleryList.push(fallbackImg);

        // Preload all gallery images in background for instant hover/click switching
        if (typeof window !== "undefined") {
          for (const src of galleryList) {
            const img = new window.Image();
            img.decoding = "async";
            img.src = src;
          }
        }

        setActiveImageIndex(0);
        setProject({
          id: row.uuid,
          name: { bn: row.name, en: row.name },
          location: { bn: row.location || "", en: row.location || "" },
          category: {
            bn: row.category?.name || "",
            en: row.category?.name || "",
          },
          status: "funding",
          image: galleryList[0],
          images: galleryList,
          pricePerShare: Number(row.pricePerShare || 0),
          totalShares: Number(row.totalShares || 0),
          soldShares: Number(row.soldShares ?? row.bookedShares ?? 0),
          returnRate: Number(row.expectedAnnualReturn || 0),
          duration: {
            bn:
              row.startDate && row.endDate
                ? `${String(row.startDate).slice(0, 10)} - ${String(row.endDate).slice(0, 10)}`
                : "",
            en:
              row.startDate && row.endDate
                ? `${String(row.startDate).slice(0, 10)} - ${String(row.endDate).slice(0, 10)}`
                : "",
          },
          description: { bn: row.description || "", en: row.description || "" },
          documents: parsedDocs,
        });
      })
      .catch(() => setProject(null));

    // Record buyer/visitor view log with timestamp & pre-fill logged-in user
    try {
      const storedUser = getStoredUser() as any;
      if (storedUser) {
        setLoggedInUser(storedUser);
        const userEmail = String(storedUser.email || "").trim();
        const userName = String(storedUser.name || "").trim();
        const userPhone = String(
          storedUser.phone || storedUser.mobileNo || "",
        ).trim();
        if (userEmail || userName || userPhone) {
          setIndividualForm((prev) => ({
            name: prev.name || userName,
            email: userEmail || prev.email,
            phone: prev.phone || userPhone,
          }));
          setOrgForm((prev) => ({
            ...prev,
            email: userEmail || prev.email,
          }));
        }
      }
      let visitorKey = "";
      if (typeof window !== "undefined") {
        visitorKey = localStorage.getItem("share-project:visitor-key") || "";
        if (!visitorKey) {
          visitorKey = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          localStorage.setItem("share-project:visitor-key", visitorKey);
        }
      }
      void recordPublicProjectView(params.id, {
        viewerId: storedUser?.id ? Number(storedUser.id) : undefined,
        viewerName: storedUser?.name || undefined,
        viewerEmail: storedUser?.email || undefined,
        viewerPhone: storedUser?.phone || storedUser?.mobileNo || undefined,
        visitorKey,
      });
      if (storedUser?.id) {
        void getProjectFavoriteStatusApi(params.id).then(setFavorited);
      }
    } catch {}
  }, [params.id]);

  const handleToggleFavorite = async () => {
    const storedUser = getStoredUser();
    if (!storedUser) {
      toast.error(
        t({
          bn: "ফেবারিট করতে অনুগ্রহ করে আগে লগইন করুন",
          en: "Please log in first to favorite this project",
        }),
      );
      router.push("/login");
      return;
    }
    setFavoriteLoading(true);
    try {
      const res = await toggleProjectFavoriteApi(params.id);
      setFavorited(res.favorited);
      toast.success(
        res.favorited
          ? t({ bn: "ফেবারিট লিস্টে যুক্ত হয়েছে", en: "Added to Favorites" })
          : t({ bn: "ফেবারিট থেকে সরানো হয়েছে", en: "Removed from Favorites" }),
      );
    } catch {
      toast.error(
        t({
          bn: "ফেবারিট আপডেট করা যায়নি",
          en: "Could not update favorite",
        }),
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  const percent = useMemo(
    () =>
      project && project.totalShares
        ? Math.round((project.soldShares / project.totalShares) * 100)
        : 0,
    [project],
  );

  const handleSubmitInvestment = async (event: React.FormEvent) => {
    event.preventDefault();
    setInvestmentError("");

    const enteredName =
      investorType === "INDIVIDUAL"
        ? individualForm.name.trim()
        : orgForm.representativeName.trim() || orgForm.organizationName.trim();
    const enteredEmail =
      investorType === "INDIVIDUAL"
        ? individualForm.email.trim()
        : orgForm.email.trim();
    const enteredPhone =
      investorType === "INDIVIDUAL"
        ? individualForm.phone.trim()
        : orgForm.officePhone.trim();

    const currentUser = getStoredUser();
    if (!currentUser) {
      let accountExists = false;
      if (enteredEmail || enteredPhone) {
        try {
          const check = await checkInvestorAccount(enteredEmail, enteredPhone);
          accountExists = Boolean(check?.exists);
        } catch {
          accountExists = false;
        }
      }

      if (!accountExists) {
        await showAlert.warning(
          t({
            bn: "বায়ার রেজিস্ট্রেশন প্রয়োজন",
            en: "Buyer Registration Required",
          }),
          t({
            bn: "এই প্রজেক্টে ইনভেস্ট করতে চাইলে আপনার বায়ার হিসেবে রেজিস্ট্রেশন করতে হবে কারণ উক্ত তথ্য দিয়ে ইতিপূর্বে আপনি রেজিস্ট্রেশন করেননি।",
            en: "To invest in this project, please register as a Buyer since no Buyer account was found with these details.",
          }),
        );
        const qs = new URLSearchParams({ role: "buyer" });
        if (enteredName) qs.set("name", enteredName);
        if (enteredEmail) qs.set("email", enteredEmail);
        if (enteredPhone) qs.set("phone", enteredPhone);
        router.push(`/register?${qs.toString()}`);
        return;
      }
    }

    let payload: any = {
      projectUuid: params.id,
      quantity,
      investorType,
    };

    if (investorType === "INDIVIDUAL") {
      if (
        !individualForm.name.trim() ||
        !individualForm.email.trim() ||
        !individualForm.phone.trim()
      ) {
        toast.error(
          t({
            bn: "অনুগ্রহ করে সকল ফিল্ড পূরণ করুন",
            en: "Please fill in all individual investor fields",
          }),
        );
        return;
      }
      payload = {
        ...payload,
        name: individualForm.name.trim(),
        email: individualForm.email.trim(),
        phone: individualForm.phone.trim(),
      };
    } else {
      if (
        !orgForm.organizationName.trim() ||
        !orgForm.organizationLocation.trim() ||
        !orgForm.email.trim() ||
        !orgForm.officePhone.trim() ||
        !orgForm.representativeName.trim() ||
        !orgForm.organizationDesignation.trim()
      ) {
        toast.error(
          t({
            bn: "অর্গানাইজেশনের প্রয়োজনীয় সকল তথ্য (নাম, লোকেশন, ইমেইল, অফিস ফোন, প্রতিনিধির নাম ও পদবী) পূরণ করুন",
            en: "Please fill in all required organization fields (Name, Location, Email, Office Phone, Rep Name & Designation)",
          }),
        );
        return;
      }
      payload = {
        ...payload,
        name:
          orgForm.representativeName.trim() || orgForm.organizationName.trim(),
        email: orgForm.email.trim(),
        phone: orgForm.officePhone.trim() || orgForm.representativePhone.trim(),
        organizationName: orgForm.organizationName.trim(),
        organizationLocation: orgForm.organizationLocation.trim(),
        organizationPhone: orgForm.officePhone.trim(),
        representativePhone: orgForm.representativePhone.trim(),
        organizationRepresentativeName: orgForm.representativeName.trim(),
        organizationDesignation: orgForm.organizationDesignation.trim(),
        tradeLicenseNumber: orgForm.tradeLicenseNumber.trim(),
      };
    }

    setSubmitting(true);
    try {
      const res: any = await requestPublicInvestment(payload);
      try {
        localStorage.setItem(
          "share-project:guest-investor",
          JSON.stringify({
            email: payload.email,
            phone: payload.phone,
            name: payload.name,
            code: res?.code,
          }),
        );
      } catch {
        /* ignore */
      }

      setSubmittedData({
        code: res?.code,
        projectName: project ? t(project.name) : "",
        quantity,
        totalAmount: total + fee,
      });
      setConfirmed(true);
      setShowModal(true);
      toast.success(
        t({
          bn: "আপনার উক্ত প্রজেক্টে ইনভেস্টের আগ্রহ দেখানোর জন্য ধন্যবাদ। সংশ্লিষ্ট কর্তৃপক্ষ আপনার তথ্যগুলো যাচাই করে আপনার সাথে যোগাযোগ করে পরবর্তী পদক্ষেপ জানাবে।",
          en: "Thank you for showing interest in this project. The concerned authority will verify your information and contact you with the next steps.",
        }),
      );
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not submit investment request.";
      setInvestmentError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!project) {
    return (
      <main className="min-h-screen bg-slate-50 pb-20 pt-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* Back button skeleton */}
          <div className="mb-5 h-5 w-24 animate-pulse rounded bg-slate-200" />

          <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm">
            {/* Hero skeleton: image on one side, 2x2 stat cards on the other */}
            <div className="grid lg:grid-cols-[1.35fr_1fr]">
              <div className="relative h-[220px] w-full animate-pulse bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 sm:h-[280px] lg:min-h-[300px]">
                <div className="absolute bottom-0 left-0 p-6 space-y-3">
                  <div className="h-6 w-32 rounded-full bg-slate-300" />
                  <div className="h-10 w-72 sm:w-96 rounded-xl bg-slate-300" />
                  <div className="h-4 w-48 rounded bg-slate-300" />
                </div>
              </div>
              <div className="grid grid-cols-2 content-center gap-3 p-4 sm:p-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse p-4 space-y-2">
                    <div className="h-3 w-16 rounded bg-slate-200" />
                    <div className="h-6 w-20 rounded bg-slate-300" />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-[1fr_420px] lg:p-10">
              {/* Left Column Skeleton */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="h-6 w-40 rounded bg-slate-200 animate-pulse" />
                  <div className="h-4 w-full rounded bg-slate-100 animate-pulse" />
                  <div className="h-4 w-5/6 rounded bg-slate-100 animate-pulse" />
                  <div className="h-4 w-2/3 rounded bg-slate-100 animate-pulse" />
                </div>

                <div className="h-40 rounded-3xl bg-slate-100 animate-pulse" />
              </div>

              {/* Right Column Skeleton */}
              <div className="space-y-4 rounded-3xl border border-slate-200 p-6 bg-slate-50/50">
                <div className="h-6 w-48 rounded bg-slate-200 animate-pulse" />
                <div className="h-12 w-full rounded-2xl bg-slate-200 animate-pulse" />
                <div className="h-10 w-full rounded-xl bg-slate-100 animate-pulse" />
                <div className="h-10 w-full rounded-xl bg-slate-100 animate-pulse" />
                <div className="h-12 w-full rounded-2xl bg-emerald-100 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-slate-50 pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <button
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t({ bn: "পেছনে", en: "Back" })}
        </button>

        <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm">
          {/* Hero: banner image on the left, 4 real stat cards on the
              right — the two columns together fill the full card width
              edge to edge, no empty space left/right and no gap between
              them; the cards stretch to the banner's full height */}
          <div className="grid items-stretch lg:grid-cols-[1.35fr_1fr]">
            <div className="flex flex-col justify-between bg-white">
              <div className="relative h-[220px] w-full shrink-0 overflow-hidden sm:h-[260px] lg:h-[280px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.images[activeImageIndex] || project.image}
                  alt={t(project.name)}
                  className="absolute inset-0 h-full w-full object-cover transition-all duration-300"
                  onError={(e) => {
                    const fallback = getProjectDefaultImage(project.category.en);
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  disabled={favoriteLoading}
                  className={`absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-md backdrop-blur-md transition cursor-pointer ${
                    favorited
                      ? "bg-rose-600 text-white hover:bg-rose-700"
                      : "bg-white/90 text-slate-800 hover:bg-white"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${favorited ? "fill-white" : "text-rose-500"}`}
                  />
                  {favorited
                    ? t({ bn: "ফেবারিট করা হয়েছে", en: "Favorited" })
                    : t({ bn: "ফেবারিট", en: "Favorite" })}
                </button>
                <div className="pointer-events-none absolute bottom-0 left-0 p-4 text-white sm:p-6">
                  <span className="rounded-full bg-emerald-500/90 px-3.5 py-1 text-xs font-bold text-white shadow-sm backdrop-blur-md">
                    {t(project.category)}
                  </span>
                  <h1 className="mt-3 text-xl font-extrabold leading-snug sm:text-3xl lg:text-4xl">
                    {t(project.name)}
                  </h1>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-white/90">
                    <MapPin className="h-4 w-4 text-emerald-400" />
                    {t(project.location)}
                  </p>
                </div>
              </div>

              {project.images.length > 1 && (
                <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-2.5 py-2.5">
                  <button
                    type="button"
                    aria-label="Previous images"
                    onClick={() => {
                      const nextIdx =
                        (activeImageIndex - 1 + project.images.length) %
                        project.images.length;
                      setActiveImageIndex(nextIdx);
                      if (thumbTrackRef.current) {
                        thumbTrackRef.current.scrollBy({
                          left: -Math.max(120, thumbTrackRef.current.clientWidth / 3),
                          behavior: "smooth",
                        });
                      }
                    }}
                    className="grid h-16 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div
                    ref={thumbTrackRef}
                    className="flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {project.images.map((imgSrc, idx) => {
                      const isActive = idx === activeImageIndex;
                      return (
                        <button
                          key={`${imgSrc}-${idx}`}
                          type="button"
                          onMouseEnter={() => setActiveImageIndex(idx)}
                          onClick={() => setActiveImageIndex(idx)}
                          className={`relative h-16 w-[calc((100%-1rem)/3)] shrink-0 overflow-hidden rounded-lg border transition cursor-pointer ${
                            isActive
                              ? "border-emerald-600 ring-2 ring-emerald-500/30"
                              : "border-slate-200 hover:border-emerald-400"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgSrc}
                            alt={`${t(project.name)} ${idx + 1}`}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              const fallback = getProjectDefaultImage(project.category.en);
                              if (e.currentTarget.src !== fallback) {
                                e.currentTarget.src = fallback;
                              }
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    aria-label="Next images"
                    onClick={() => {
                      const nextIdx = (activeImageIndex + 1) % project.images.length;
                      setActiveImageIndex(nextIdx);
                      if (thumbTrackRef.current) {
                        thumbTrackRef.current.scrollBy({
                          left: Math.max(120, thumbTrackRef.current.clientWidth / 3),
                          behavior: "smooth",
                        });
                      }
                    }}
                    className="grid h-16 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* 4 compact stat cards + Approx Size / Construction Cost right below them */}
            <div className="flex flex-col justify-start gap-2.5 bg-white p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    l: { bn: "শেয়ার মূল্য", en: "Share price" },
                    v: taka(project.pricePerShare),
                  },
                  {
                    l: { bn: "প্রত্যাশিত রিটার্ন", en: "Expected return" },
                    v: `${num(project.returnRate)}%`,
                  },
                  {
                    l: { bn: "মেয়াদ", en: "Duration" },
                    v: (() => {
                      const first = t(project.duration)?.split(" ")[0] || "";
                      return first ? formatDisplayDate(first) : "—";
                    })(),
                  },
                  {
                    l: { bn: "উপলব্ধ শেয়ার", en: "Available shares" },
                    v: num(available),
                  },
                ].map((x) => (
                  <div
                    key={x.l.en}
                    className="flex flex-col justify-center rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                  >
                    <p className="text-[11px] font-medium text-slate-400">{t(x.l)}</p>
                    <p className="mt-1 break-words text-sm font-bold text-slate-900">{x.v}</p>
                  </div>
                ))}
              </div>

              {((projectMeta.approxSizeSqFt || 0) > 0 ||
                (projectMeta.perSqFtRate || 0) > 0 ||
                (projectMeta.totalApproxCost || 0) > 0) && (
                <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-3">
                  {(projectMeta.approxSizeSqFt || 0) > 0 && (
                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs">
                      <span className="text-slate-500 font-medium">Approx. Size / Share</span>
                      <span className="font-bold text-slate-800">{num(projectMeta.approxSizeSqFt || 0)} sq.ft</span>
                    </div>
                  )}
                  {(projectMeta.perSqFtRate || 0) > 0 && (
                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs">
                      <span className="text-slate-500 font-medium">Construction Cost / Sq.Ft</span>
                      <span className="font-bold text-slate-800">{taka(projectMeta.perSqFtRate || 0)}</span>
                    </div>
                  )}
                  {(projectMeta.totalApproxCost || 0) > 0 && (
                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs">
                      <span className="text-slate-500 font-medium">Approx. Construction Cost / Share</span>
                      <span className="font-bold text-emerald-700">{taka(projectMeta.totalApproxCost || 0)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-6 p-4 sm:gap-8 sm:p-8 lg:grid-cols-[1fr_420px] lg:p-10">
            {/* Left Column: Details & Documents */}
            <div className="flex min-w-0 flex-col">
              <h2 className="text-xl font-bold text-slate-900">
                {t({ bn: "প্রজেক্ট পরিচিতি", en: "Project overview" })}
              </h2>
              <p className="mt-3 max-w-3xl leading-relaxed text-slate-600 whitespace-pre-line">
                {stripLegacyEntityBlock(t(project.description))}
              </p>

              {/* Project video — only when the project actually has one */}
              {projectVideoDoc ? (
                <div className="mt-6 w-full">
                  <h3 className="text-sm font-bold text-slate-900">
                    {t({ bn: "প্রজেক্ট ভিডিও", en: "Project video" })}
                  </h3>
                  <video
                    src={projectVideoDoc.url}
                    controls
                    preload="metadata"
                    playsInline
                    className="mt-2 aspect-video w-full rounded-2xl border border-slate-200 bg-slate-900 object-cover"
                  />
                </div>
              ) : null}

              {/* Project Documents (Login Required) */}
              <div className="mt-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-emerald-600" />
                      {t({
                        bn: "প্রজেক্ট ডকুমেন্টস",
                        en: "Project Documents",
                      })}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {t({
                        bn: "প্রজেক্ট সম্পর্কিত অনুমোদিত কাগজপত্র ও ডকুমেন্টস",
                        en: "Verified project documents and downloadable files.",
                      })}
                    </p>
                  </div>
                </div>

                {!loggedInUser ? (
                  <div className="rounded-2xl border border-dashed border-amber-200 bg-amber-50/70 p-6 text-center">
                    <Lock className="mx-auto h-8 w-8 text-amber-500" />
                    <h4 className="mt-2.5 text-sm font-bold text-slate-900">
                      {t({
                        bn: "ডকুমেন্ট দেখতে ও ডাউনলোড করতে লগইন করুন",
                        en: "Login First to View & Download Documents",
                      })}
                    </h4>
                    <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
                      {t({
                        bn: "লগইন ছাড়া আপনি শুধুমাত্র প্রজেক্টটি দেখতে পারবেন। প্রজেক্টের ডকুমেন্ট দেখতে ও ডাউনলোড করতে অনুগ্রহ করে লগইন করুন।",
                        en: "Guests can view project details only. Please log in as a Buyer or Seller to view and download project documents.",
                      })}
                    </p>
                    <Link
                      href="/login"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      {t({ bn: "লগইন করুন", en: "Log In" })}
                    </Link>
                  </div>
                ) : project.documents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                    {t({
                      bn: "এই প্রজেক্টের জন্য কোনো ডকুমেন্ট আপলোড করা হয়নি।",
                      en: "No documents have been uploaded for this project yet.",
                    })}
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {project.documents.map((doc, idx) => (
                      <div
                        key={`${doc.url}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-emerald-200 hover:bg-emerald-50/20"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900">
                              {doc.title}
                            </p>
                            <p className="text-[11px] uppercase text-slate-400">
                              {doc.fileType || "Document"}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                            title="Preview Document"
                          >
                            <Eye className="h-3 w-3" />
                            Preview
                          </button>
                          <a
                            href={doc.url}
                            download={doc.title || "document"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                            title="Download Document"
                          >
                            <Download className="h-3 w-3" />
                            Download
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {projectMeta.ownerId &&
                ["organization", "organisation"].includes(
                  (projectMeta.userType || "").toLowerCase(),
                ) && (
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/organizations/${projectMeta.ownerId}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
                    >
                      <Building2 className="h-4 w-4 text-emerald-600" />
                      {projectMeta.companyName || "Organization Channel"} — Visit Channel &amp; Follow
                    </Link>
                  </div>
                )}

            </div>

            {/* Right Aside: Investment Form */}
            <aside className="h-fit rounded-[28px] border border-slate-200 bg-slate-50 p-6 shadow-sm lg:sticky lg:top-28">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">
                  {t({
                    bn: "শেয়ার বিক্রয় অগ্রগতি",
                    en: "Shares sold progress",
                  })}
                </span>
                <span className="font-bold text-slate-800">{percent}%</span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                  style={{ width: `${percent}%` }}
                />
              </div>

              {/* Quantity Selector */}
              <label className="mt-6 block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {t({ bn: "শেয়ার পরিমাণ (Quantity)", en: "Share Quantity" })}
              </label>
              <div className="mt-2 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-2">
                <button
                  type="button"
                  onClick={() => setQuantity((v) => Math.max(1, v - 1))}
                  className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <strong className="text-xl font-extrabold text-slate-900">
                  {num(quantity)}
                </strong>
                <button
                  type="button"
                  onClick={() => setQuantity((v) => Math.min(available, v + 1))}
                  className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                  disabled={available > 0 && quantity >= available}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Calculation Summary */}
              <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>{t({ bn: "শেয়ার মূল্য", en: "Share value" })}</span>
                  <span className="font-semibold text-slate-700">
                    {taka(total)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>
                    {t({ bn: "সেবা ফি (১%)", en: "Service fee (1%)" })}
                  </span>
                  <span className="font-semibold text-slate-700">
                    {taka(fee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                  <span>
                    {t({ bn: "সর্বমোট বিনিয়োগ", en: "Total Amount" })}
                  </span>
                  <span className="text-emerald-700">{taka(total + fee)}</span>
                </div>
              </div>

              {investmentError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 font-medium">
                  {investmentError}
                </div>
              )}

              {confirmed ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-3">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h4 className="font-bold text-emerald-900 mb-1">
                    {t({ bn: "অনুরোধ জমা হয়েছে!", en: "Request Submitted!" })}
                  </h4>
                  <p className="text-xs text-emerald-700 mb-4 leading-relaxed">
                    {t({
                      bn: "এডমিনের পর্যালোচনার পর কনফার্মেশন পাবেন।",
                      en: "You will receive confirmation after Admin review.",
                    })}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowModal(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 underline hover:text-emerald-900"
                  >
                    {t({
                      bn: "বিস্তারিত কনফার্মেশন দেখুন",
                      en: "View confirmation details",
                    })}
                  </button>
                </div>
              ) : (
                <form
                  noValidate
                  className="mt-6 space-y-4"
                  onSubmit={handleSubmitInvestment}
                >
                  {/* Requirement 2: Investor Type Dropdown */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      {t({
                        bn: "বায়ারের ধরণ নির্বাচন করুন",
                        en: "Select Buyer Type",
                      })}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setInvestorType("INDIVIDUAL")}
                        className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition ${
                          investorType === "INDIVIDUAL"
                            ? "border-emerald-600 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <User className="h-4 w-4" />
                        {t({ bn: "সাধারণ ইউজার", en: "Individual" })}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInvestorType("ORGANIZATION")}
                        className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition ${
                          investorType === "ORGANIZATION"
                            ? "border-emerald-600 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Building2 className="h-4 w-4" />
                        {t({ bn: "অর্গানাইজেশন", en: "Organization" })}
                      </button>
                    </div>
                  </div>

                  {/* Form fields based on Investor Type (NO PASSWORD FIELD) */}
                  {investorType === "INDIVIDUAL" ? (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({ bn: "আপনার পুরো নাম", en: "Full Name" })}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          required
                          type="text"
                          placeholder={t({
                            bn: "যেমন: কাজী নজরুল",
                            en: "e.g. Kazi Nazrul",
                          })}
                          value={individualForm.name}
                          onChange={(e) =>
                            setIndividualForm({
                              ...individualForm,
                              name: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({ bn: "মোবাইল নাম্বার", en: "Phone Number" })}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="017xxxxxxxx"
                          value={individualForm.phone}
                          onChange={(e) =>
                            setIndividualForm({
                              ...individualForm,
                              phone: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({ bn: "ইমেইল অ্যাড্রেস", en: "Email Address" })}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          required
                          type="email"
                          readOnly={Boolean(loggedInUser?.email)}
                          placeholder="investor@example.com"
                          value={individualForm.email}
                          onChange={(e) =>
                            setIndividualForm({
                              ...individualForm,
                              email: e.target.value,
                            })
                          }
                          className={`w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${
                            loggedInUser?.email
                              ? "bg-slate-100 cursor-not-allowed"
                              : "bg-white"
                          }`}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Organization Name */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({
                            bn: "অর্গানাইজেশনের নাম",
                            en: "Organization Name",
                          })}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          required
                          type="text"
                          placeholder={t({
                            bn: "প্রতিষ্ঠানের পুরো নাম (যেমন: অ্যাপেক্স লিমিটেড)",
                            en: "e.g. Apex Holdings Ltd.",
                          })}
                          value={orgForm.organizationName}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              organizationName: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* Organization Location */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({
                            bn: "অর্গানাইজেশনের লোকেশন / অফিস ঠিকানা",
                            en: "Organization Location / Office Address",
                          })}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          required
                          type="text"
                          placeholder={t({
                            bn: "যেমন: রোড ১২, গুলশান-২, ঢাকা",
                            en: "e.g. Road 12, Gulshan-2, Dhaka",
                          })}
                          value={orgForm.organizationLocation}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              organizationLocation: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* Official Email */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({ bn: "অফিসিয়াল ইমেইল", en: "Official Email" })}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          required
                          type="email"
                          readOnly={Boolean(loggedInUser?.email)}
                          placeholder="info@company.com"
                          value={orgForm.email}
                          onChange={(e) =>
                            setOrgForm({ ...orgForm, email: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* Office Phone Number */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({
                            bn: "অফিস ফোন নাম্বার",
                            en: "Office Phone Number",
                          })}{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="02-xxxxxxx বা 017xxxxxxxx"
                          value={orgForm.officePhone}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              officePhone: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* Representative Name & Designation */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {t({ bn: "প্রতিনিধির নাম", en: "Rep. Name" })}{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            required
                            type="text"
                            placeholder={t({
                              bn: "প্রতিনিধির নাম",
                              en: "Representative Name",
                            })}
                            value={orgForm.representativeName}
                            onChange={(e) =>
                              setOrgForm({
                                ...orgForm,
                                representativeName: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {t({ bn: "পদবী (Designation)", en: "Designation" })}{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            required
                            type="text"
                            placeholder="Managing Director / CEO"
                            value={orgForm.organizationDesignation}
                            onChange={(e) =>
                              setOrgForm({
                                ...orgForm,
                                organizationDesignation: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Representative Phone */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {t({
                            bn: "প্রতিনিধির মোবাইল নাম্বার",
                            en: "Representative Phone Number",
                          })}
                        </label>
                        <input
                          type="tel"
                          placeholder="017xxxxxxxx"
                          value={orgForm.representativePhone}
                          onChange={(e) =>
                            setOrgForm({
                              ...orgForm,
                              representativePhone: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-600 disabled:opacity-50"
                  >
                    {submitting
                      ? t({ bn: "অনুরোধ পাঠানো হচ্ছে...", en: "Submitting..." })
                      : t({
                          bn: "বায়ার অনুরোধ পাঠান",
                          en: "Submit purchase request",
                        })}
                  </button>
                </form>
              )}

              <Link
                href="/dashboard/my-investments"
                className="mt-4 block text-center text-xs font-semibold text-emerald-600 hover:underline"
              >
                {t({
                  bn: "আমার ক্রয় / বিনিয়োগ দেখুন",
                  en: "View my purchases",
                })}
              </Link>
            </aside>
          </div>
        </div>
      </div>

      {/* Requirement 4: Post-Investment Confirmation Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Close button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                {t({
                  bn: "ক্রয় অনুরোধ সফলভাবে গৃহীত হয়েছে!",
                  en: "Purchase Request Submitted Successfully!",
                })}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-500">
                {t({
                  bn: "আপনার ক্রয় অনুরোধটি এডমিনের রিভিউ এর জন্য জমা হয়েছে। একটি নিশ্চিতকরণ ইমেইলও পাঠানো হয়েছে।",
                  en: "Your purchase request is pending Admin review. A confirmation email has also been sent.",
                })}
              </p>
            </div>

            {/* Summary Details */}
            {submittedData && (
              <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">
                    {t({ bn: "ট্র্যাকিং কোড:", en: "Tracking Code:" })}
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {submittedData.code}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">
                    {t({ bn: "প্রজেক্ট:", en: "Project:" })}
                  </span>
                  <span className="min-w-0 break-words text-right font-semibold text-slate-800">
                    {submittedData.projectName}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">
                    {t({ bn: "শেয়ার সংখ্যা:", en: "Shares Quantity:" })}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {submittedData.quantity}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">
                    {t({ bn: "মোট পরিমাণ:", en: "Total Amount:" })}
                  </span>
                  <span className="font-bold text-emerald-700 text-sm">
                    ৳{Number(submittedData.totalAmount || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {/* Prompt */}
            <p className="mt-6 text-center text-xs font-semibold text-slate-700">
              {t({
                bn: "আপনি কি ড্যাশবোর্ডে যেতে চান? (ড্যাশবোর্ড ব্যবহারের জন্য লগইন করতে হবে)",
                en: "Would you like to go to the Dashboard? (Login is required to access the dashboard)",
              })}
            </p>

            {/* Modal Actions (2 Buttons as requested) */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  router.push("/login?redirect=/dashboard/my-investments")
                }
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-500/20 transition hover:from-emerald-600 hover:to-teal-700"
              >
                <LogIn className="h-4 w-4" />
                {t({
                  bn: "ড্যাশবোর্ডে যান (লগইন)",
                  en: "Go to Dashboard (Login)",
                })}
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-100"
              >
                {t({ bn: "এই পেজেই থাকুন", en: "Stay on this page" })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Preview Modal (PDF & JPEG/PNG/JFIF/JPG) */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900">
                  {previewDoc.title}
                </h3>
                <p className="text-[11px] text-slate-500 uppercase">
                  {previewDoc.fileType || "Document"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.url}
                  download={previewDoc.title || "document"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="bg-slate-50 p-4">
              {previewDoc.url.toLowerCase().includes(".pdf") ||
              previewDoc.title.toLowerCase().includes(".pdf") ||
              (previewDoc.fileType || "").toLowerCase().includes("pdf") ||
              previewDoc.url.includes("/documents/") ? (
                <iframe
                  src={previewDoc.url}
                  title={previewDoc.title}
                  className="h-[72vh] w-full rounded-xl border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.title}
                  className="mx-auto max-h-[72vh] w-auto rounded-xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

