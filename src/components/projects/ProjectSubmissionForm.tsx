"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Lock,
  LogIn,
  UserPlus,
  Check,
  Building2,
  Users,
  User,
  Eye,
  FileCheck,
  FileSpreadsheet,
  Briefcase,
  Upload,
  X,
  Download,
  Loader2,
  Video,
} from "lucide-react";
import toast from "react-hot-toast";
import { useLang } from "@/lib/i18n";
import {
  createPublicShareProject,
  getOwnerProjectByUuid,
  getPublicCategories,
  getPublicLocations,
  getShareUserProfile,
  updateOwnerProject,
  LocationDivision,
} from "@/lib/share-project-api";
import { BANGLADESH_DIVISIONS_DATA } from "@/lib/locations-data";
import {
  downloadSampleProjectExcel,
  parseProjectExcelFile,
  validateAndMapProjectExcel,
} from "@/lib/project-excel";
import {
  getStoredAccessToken,
  getStoredUser,
} from "@/lib/admin-auth/adminAuthStorage";

interface UploadedFileItem {
  url: string;
  title: string;
  fileName: string;
  fileType?: string;
}

const MAX_PROJECT_VIDEO_SIZE = 200 * 1024 * 1024;

type EntityPattern = "individual" | "community" | "organization";

export function stripLegacyEntityBlock(desc: string): string {
  if (!desc) return "";
  return desc.replace(/\n*\s*---\s*\n\s*📋\s*\*\*\[Entity & Creator Profile\]\*\*[\s\S]*$/m, "").trim();
}

function normalizeEntityPattern(raw?: string | null): EntityPattern {
  const v = String(raw || "").toLowerCase().trim();
  if (v === "organisation" || v === "organization") return "organization";
  if (v === "community") return "community";
  return "individual";
}

function isPdfAsset(item: { url?: string; fileName?: string; title?: string; fileType?: string }): boolean {
  const u = (item.url || "").toLowerCase();
  const fn = (item.fileName || item.title || "").toLowerCase();
  const ft = (item.fileType || "").toLowerCase();
  return u.startsWith("data:application/pdf") || u.endsWith(".pdf") || fn.endsWith(".pdf") || ft.includes("pdf");
}

function isImageAsset(item: { url?: string; fileName?: string; title?: string; fileType?: string }): boolean {
  const u = (item.url || "").toLowerCase();
  const fn = (item.fileName || item.title || "").toLowerCase();
  const ft = (item.fileType || "").toLowerCase();
  return (
    u.startsWith("data:image/") ||
    /\.(jpe?g|png|jfif|webp|gif)(\?|#|$)/i.test(u) ||
    /\.(jpe?g|png|jfif|webp|gif)$/i.test(fn) ||
    ft.includes("image") ||
    ["jpg", "jpeg", "png", "jfif", "webp"].includes(ft)
  );
}

export function ProjectSubmissionForm({
  editProjectId,
  inDashboard = false,
}: {
  editProjectId?: string;
  inDashboard?: boolean;
}) {
  const router = useRouter();
  const { t } = useLang();
  const isEditMode = Boolean(editProjectId);

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [divisions, setDivisions] = useState<LocationDivision[]>(BANGLADESH_DIVISIONS_DATA);
  const [loadingLocations, setLoadingLocations] = useState<boolean>(true);
  const [loadingEdit, setLoadingEdit] = useState<boolean>(Boolean(editProjectId));
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [previewItem, setPreviewItem] = useState<UploadedFileItem | null>(null);
  const [projectVideo, setProjectVideo] = useState<File | null>(null);
  const [excelImportStatus, setExcelImportStatus] = useState<{
    ok: boolean;
    message: string;
    missing?: string[];
  } | null>(null);

  const [form, setForm] = useState({
    name: "",
    categoryId: 0,
    description: "",
    location: "",
    approxSizeSqFt: 0,
    perSqFtRate: 0,
    totalApproxCost: 0,
    landSize: "",
    proposedFlats: 0,
    apartmentsPerFloor: 0,
    landFacing: "",
    cornerPlot: "",
    nearbyFacilities: "",
    handoverDate: "",
    totalInvestmentAmount: 0,
    totalShares: 0,
    bookedShares: 0,
    pricePerShare: 0,
    minimumInvestment: 0,
    expectedAnnualReturn: 0,
    startDate: "",
    endDate: "",
  });

  // Entity Pattern (Individual / Community / Organization)
  const [entityType, setEntityType] = useState<EntityPattern>("individual");
  const [entityForm, setEntityForm] = useState({
    creatorName: "",
    creatorEmail: "",
    creatorPhone: "",
    nidNumber: "",
    profession: "",
    designation: "",
    companyName: "",
    memberCount: 0,
    communityRegNo: "",
    communityPurpose: "",
    businessType: "Private Limited Company",
    tradeLicenseNo: "",
    tinBinNo: "",
    websiteUrl: "",
    socialLink: "",
    officeAddress: "",
  });

  const [slotFiles, setSlotFiles] = useState<Record<string, UploadedFileItem[]>>({});

  useEffect(() => {
    const token = getStoredAccessToken();
    if (!token) {
      setIsLoggedIn(false);
      setShowLoginModal(true);
    } else {
      setIsLoggedIn(true);
      setShowLoginModal(false);
      const user = getStoredUser();
      setCurrentUser(user);

      // Auto-fill Seller profile info from stored user + fresh profile API
      const applyUserProfile = (u: any) => {
        if (!u || editProjectId) return;
        const p = (u.profile as Record<string, any>) || {};
        setEntityType(normalizeEntityPattern(p.entityType || u.userType));
        setEntityForm((prev) => ({
          ...prev,
          creatorName: prev.creatorName || u.name || "",
          creatorEmail: prev.creatorEmail || u.email || "",
          creatorPhone: prev.creatorPhone || u.phone || u.mobileNo || p.phone || "",
          nidNumber: prev.nidNumber || p.nidNumber || "",
          profession: prev.profession || p.profession || "",
          designation:
            prev.designation ||
            p.designation ||
            p.signatoryDesignation ||
            p.communityDesignation ||
            "",
          companyName: prev.companyName || p.companyName || p.communityName || "",
          memberCount: prev.memberCount || Number(p.memberCount || 0),
          communityRegNo: prev.communityRegNo || p.communityRegNo || "",
          communityPurpose: prev.communityPurpose || p.communityPurpose || "",
          businessType: p.businessType || prev.businessType || "Private Limited Company",
          tradeLicenseNo: prev.tradeLicenseNo || p.tradeLicense || p.tradeLicenseNo || "",
          tinBinNo: prev.tinBinNo || p.tinBinNo || "",
          websiteUrl: prev.websiteUrl || p.website || "",
          socialLink: prev.socialLink || p.facebookPage || p.socialLink || "",
          officeAddress:
            prev.officeAddress || p.officeAddress || p.presentAddress || p.communityAddress || "",
        }));
      };

      if (user) applyUserProfile(user);
      void getShareUserProfile()
        .then((fresh) => {
          if (fresh) {
            setCurrentUser(fresh);
            applyUserProfile(fresh);
          }
        })
        .catch(() => {});
    }

    void getPublicCategories()
      .then((rows) => setCategories(rows.map((row) => ({ id: row.id, name: row.name }))))
      .catch(() => setCategories([]));

    setLoadingLocations(true);
    void getPublicLocations()
      .then((res: any) => {
        const list = res?.divisions || res?.data?.divisions || (Array.isArray(res) ? res : []);
        if (list && list.length > 0) setDivisions(list);
      })
      .catch(() => {})
      .finally(() => setLoadingLocations(false));
  }, [editProjectId]);

  // Load existing project when in Edit Mode
  useEffect(() => {
    if (!editProjectId) return;
    setLoadingEdit(true);
    void getOwnerProjectByUuid(editProjectId)
      .then((proj: any) => {
        setForm({
          name: proj.name || "",
          categoryId: Number(proj.categoryId || proj.category?.id || 0),
          description: stripLegacyEntityBlock(String(proj.description || "")),
          location: proj.location || "",
          approxSizeSqFt: Number(proj.approxSizeSqFt || 0),
          perSqFtRate: Number(proj.perSqFtRate || 0),
          totalApproxCost: Number(proj.totalApproxCost || 0),
          landSize: proj.landSize || "",
          proposedFlats: Number(proj.proposedFlats || 0),
          apartmentsPerFloor: Number(proj.apartmentsPerFloor || 0),
          landFacing: proj.landFacing || "",
          cornerPlot: proj.cornerPlot || "",
          nearbyFacilities: proj.nearbyFacilities || "",
          handoverDate: proj.handoverDate ? String(proj.handoverDate).slice(0, 10) : "",
          totalInvestmentAmount: Number(proj.totalInvestmentAmount || 0),
          totalShares: Number(proj.totalShares || 0),
          bookedShares: Number(proj.bookedShares || 0),
          pricePerShare: Number(proj.pricePerShare || 0),
          minimumInvestment: Number(proj.minimumInvestment || 0),
          expectedAnnualReturn: Number(proj.expectedAnnualReturn || 0),
          startDate: proj.startDate ? String(proj.startDate).slice(0, 10) : "",
          endDate: proj.endDate ? String(proj.endDate).slice(0, 10) : "",
        });
        setEntityType(normalizeEntityPattern(proj.userType));
        setEntityForm({
          creatorName: proj.creatorName || "",
          creatorEmail: proj.creatorEmail || "",
          creatorPhone: proj.creatorPhone || "",
          nidNumber: proj.nidNumber || "",
          profession: proj.profession || "",
          designation: proj.designation || "",
          companyName: proj.companyName || "",
          memberCount: Number(proj.memberCount || 0),
          communityRegNo: proj.communityRegNo || "",
          communityPurpose: proj.communityPurpose || "",
          businessType: proj.businessType || "Private Limited Company",
          tradeLicenseNo: proj.tradeLicenseNo || "",
          tinBinNo: proj.tinBinNo || "",
          websiteUrl: proj.websiteUrl || "",
          socialLink: proj.socialLink || "",
          officeAddress: proj.officeAddress || "",
        });

        const nextSlots: Record<string, UploadedFileItem[]> = {};
        const imgs = Array.isArray(proj.images) ? proj.images : [];
        if (imgs.length > 0) {
          nextSlots["projectImages"] = imgs.map((img: any, idx: number) => ({
            url: img.url,
            title: img.title || `Project Image ${idx + 1}`,
            fileName: img.title || `image-${idx + 1}.jpg`,
            fileType: "image",
          }));
        } else if (proj.thumbnailUrl) {
          nextSlots["projectImages"] = [
            {
              url: proj.thumbnailUrl,
              title: "Project Thumbnail",
              fileName: "thumbnail.jpg",
              fileType: "image",
            },
          ];
        }

        const docs = Array.isArray(proj.documents) ? proj.documents : [];
        if (docs.length > 0) {
          nextSlots["brochureDoc"] = [];
          nextSlots["legalDoc"] = [];
          nextSlots["otherDocs"] = [];
          docs.forEach((doc: any, idx: number) => {
            const item: UploadedFileItem = {
              url: doc.url,
              title: doc.title || `Document ${idx + 1}`,
              fileName: doc.title || `document-${idx + 1}`,
              fileType: doc.fileType || "",
            };
            const tLower = String(doc.title || "").toLowerCase();
            if (tLower.includes("brochure") || tLower.includes("ব্রোশিউর")) {
              nextSlots["brochureDoc"].push(item);
            } else if (tLower.includes("legal") || tLower.includes("আইনি") || tLower.includes("clearance")) {
              nextSlots["legalDoc"].push(item);
            } else {
              nextSlots["otherDocs"].push(item);
            }
          });
        }
        setSlotFiles(nextSlots);
      })
      .catch((err) => {
        toast.error(err?.message || "Could not load project for editing");
      })
      .finally(() => setLoadingEdit(false));
  }, [editProjectId]);

  const isBuyer = useMemo(() => {
    if (!currentUser) return false;
    const email = String(currentUser.email || "").toLowerCase();
    if (email === "owner@shareproject.com") return false;
    const role = String(currentUser.role || "").toLowerCase();
    const uType = String(currentUser.userType || currentUser.user_type || "").toLowerCase();
    const profileRole = String(currentUser.profile?.role || "").toLowerCase();
    return (
      role === "investor" ||
      role === "buyer" ||
      role.includes("buyer") ||
      role.includes("investor") ||
      uType === "investor" ||
      uType === "buyer" ||
      profileRole === "buyer" ||
      profileRole === "investor"
    );
  }, [currentUser]);

  const handleSlotFiles = (
    slotKey: string,
    slotTitle: string,
    files: FileList | null,
    isMultiple: boolean = false
  ) => {
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const asset: UploadedFileItem = {
          url: String(reader.result || ""),
          title: `${slotTitle} (${file.name})`,
          fileName: file.name,
          fileType: file.type || file.name.split(".").pop() || "",
        };
        setSlotFiles((prev) => {
          const current = prev[slotKey] || [];
          return {
            ...prev,
            [slotKey]: isMultiple ? [...current, asset] : [asset],
          };
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleProjectVideoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast.error(t({ bn: "অনুগ্রহ করে একটি ভিডিও ফাইল নির্বাচন করুন", en: "Please select a video file." }));
      return;
    }
    if (file.size > MAX_PROJECT_VIDEO_SIZE) {
      toast.error(t({ bn: "ভিডিও ফাইলের সর্বোচ্চ সাইজ ২০০ এমবি", en: "The video must be 200 MB or smaller." }));
      return;
    }
    setProjectVideo(file);
  };

  const removeSingleSlotFile = (slotKey: string, index: number) => {
    setSlotFiles((prev) => {
      const current = prev[slotKey] || [];
      const nextList = current.filter((_, idx) => idx !== index);
      const next = { ...prev };
      if (nextList.length === 0) delete next[slotKey];
      else next[slotKey] = nextList;
      return next;
    });
  };

  const handleInvestmentChange = (field: "target" | "shares", val: number) => {
    setForm((prev) => {
      const next = { ...prev };
      if (field === "target") next.totalInvestmentAmount = val;
      if (field === "shares") next.totalShares = val;
      if (next.totalShares > 0 && next.totalInvestmentAmount > 0) {
        next.pricePerShare = Math.round(next.totalInvestmentAmount / next.totalShares);
        if (!next.minimumInvestment) next.minimumInvestment = next.pricePerShare;
      }
      return next;
    });
  };

  const handleApproxDevChange = (field: "size" | "rate", val: number) => {
    setForm((prev) => {
      const next = { ...prev };
      if (field === "size") next.approxSizeSqFt = val;
      if (field === "rate") next.perSqFtRate = val;
      if (next.approxSizeSqFt > 0 && next.perSqFtRate > 0) {
        next.totalApproxCost = Math.round(next.approxSizeSqFt * next.perSqFtRate);
      }
      return next;
    });
  };

  const handleExcelFileUpload = async (file?: File) => {
    if (!file) return;
    setExcelImportStatus(null);
    try {
      const raw = await parseProjectExcelFile(file);
      const result = validateAndMapProjectExcel(raw, categories, form.categoryId);

      // Populate form & entity fields with parsed values
      setForm((prev) => ({
        ...prev,
        ...result.formValues,
        categoryId: result.formValues.categoryId || prev.categoryId,
      }));
      setEntityType(result.entityType);
      setEntityForm((prev) => ({
        ...prev,
        creatorName: result.entityValues.creatorName || prev.creatorName,
        creatorEmail: result.entityValues.creatorEmail || prev.creatorEmail,
        creatorPhone: result.entityValues.creatorPhone || prev.creatorPhone,
        nidNumber: result.entityValues.nidNumber || prev.nidNumber,
        profession: result.entityValues.profession || prev.profession,
        designation: result.entityValues.designation || prev.designation,
        companyName: result.entityValues.companyName || prev.companyName,
        memberCount: result.entityValues.memberCount || prev.memberCount,
        communityRegNo: result.entityValues.communityRegNo || prev.communityRegNo,
        communityPurpose: result.entityValues.communityPurpose || prev.communityPurpose,
        businessType: result.entityValues.businessType || prev.businessType,
        tradeLicenseNo: result.entityValues.tradeLicenseNo || prev.tradeLicenseNo,
        tinBinNo: result.entityValues.tinBinNo || prev.tinBinNo,
        websiteUrl: result.entityValues.websiteUrl || prev.websiteUrl,
        socialLink: result.entityValues.socialLink || prev.socialLink,
        officeAddress: result.entityValues.officeAddress || prev.officeAddress,
      }));

      if (!result.ok) {
        const missingLabels = result.missingFields.map((m) => m.labelBn);
        const msg = t({
          bn: `এক্সেল ইমপোর্ট হয়েছে, তবে "${result.matchedCategoryName || "নির্বাচিত"}" ক্যাটাগরির জন্য নিচের আবশ্যক ফিল্ডগুলো অনুপস্থিত:`,
          en: `Excel imported, but the following required fields for "${result.matchedCategoryName || "selected"}" category are missing:`,
        });
        setExcelImportStatus({ ok: false, message: msg, missing: missingLabels });
        toast.error(
          t({
            bn: `${missingLabels.length}টি আবশ্যক ফিল্ড এক্সেলে পূরণ করা হয়নি!`,
            en: `${missingLabels.length} required fields missing in Excel!`,
          }),
        );
      } else {
        const msg = t({
          bn: `এক্সেল থেকে "${result.matchedCategoryName}" ক্যাটাগরির সকল তথ্য সফলভাবে ফিল্ডগুলোতে বসানো হয়েছে! এখন শুধু ছবি/ডকুমেন্ট দিয়ে সাবমিট করুন।`,
          en: `All fields for "${result.matchedCategoryName}" imported from Excel successfully! Upload images/documents and submit.`,
        });
        setExcelImportStatus({ ok: true, message: msg });
        toast.success(t({ bn: "এক্সেল ডেটা সফলভাবে ইমপোর্ট হয়েছে!", en: "Excel data imported successfully!" }));
      }
    } catch (err: any) {
      const msg = err?.message || t({ bn: "এক্সেল ফাইল পড়তে সমস্যা হয়েছে।", en: "Could not read Excel file." });
      setExcelImportStatus({ ok: false, message: msg });
      toast.error(msg);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!getStoredAccessToken()) {
      setShowLoginModal(true);
      return;
    }

    if (isBuyer) {
      toast.error(t({ bn: "বায়ার অ্যাকাউন্ট থেকে প্রজেক্ট তৈরি করার অনুমতি নেই।", en: "Buyer accounts cannot create projects." }));
      return;
    }

    if (!form.name || !form.categoryId || !form.description || !form.location) {
      toast.error(t({ bn: "প্রজেক্টের সাধারণ তথ্য (নাম, ক্যাটাগরি, লোকেশন ও বিবরণ) পূরণ করুন", en: "Please fill in all basic project fields" }));
      return;
    }

    if (form.totalShares <= 0 || form.pricePerShare <= 0 || form.totalInvestmentAmount <= 0) {
      toast.error(t({ bn: "সঠিক বিনিয়োগ ও শেয়ার সংখ্যা প্রদান করুন", en: "Please provide valid investment and share details" }));
      return;
    }

    if (form.bookedShares < 0 || form.bookedShares > form.totalShares) {
      toast.error(t({ bn: "বুকড শেয়ার সংখ্যা মোট শেয়ারের চেয়ে বেশি হতে পারবে না", en: "Booked shares cannot exceed total shares" }));
      return;
    }

    if (!form.startDate || !form.endDate) {
      toast.error(t({ bn: "প্রজেক্টের শুরুর ও সমাপ্তির তারিখ নির্বাচন করুন", en: "Please specify start and end dates" }));
      return;
    }

    if (
      !form.landSize.trim() ||
      form.proposedFlats <= 0 ||
      form.apartmentsPerFloor <= 0 ||
      form.approxSizeSqFt <= 0 ||
      form.totalApproxCost <= 0 ||
      !form.landFacing.trim() ||
      !form.cornerPlot.trim() ||
      !form.nearbyFacilities.trim() ||
      !form.handoverDate.trim()
    ) {
      toast.error(
        t({
          bn: "তুলনার জন্য ল্যান্ড শেয়ারের সকল আবশ্যক তথ্য (জমির পরিমাণ, ফ্ল্যাট সংখ্যা, ফ্ল্যাট সাইজ, নির্মাণ ব্যয়, ফেসিং, কর্নার প্লট, আশেপাশের সুবিধা ও হ্যান্ডওভার তারিখ) পূরণ করুন",
          en: "Please fill in all required land share comparison fields (Land Size, Proposed Flats, Apartments/Floor, Flat Size, Construction Cost, Land Facing, Corner Plot, Nearby Facilities & Handover Date)",
        }),
      );
      return;
    }

    const projectImages = slotFiles["projectImages"] || [];
    if (!isEditMode && projectImages.length === 0) {
      toast.error(t({ bn: "অনুগ্রহ করে কমপক্ষে ১টি প্রজেক্ট ছবি আপলোড করুন", en: "Please upload at least 1 project image" }));
      return;
    }

    const allDocs: Array<{ url: string; title: string; fileType?: string }> = [];
    Object.entries(slotFiles).forEach(([key, items]) => {
      if (key !== "projectImages") {
        items.forEach((item) => allDocs.push({ url: item.url, title: item.title, fileType: item.fileType }));
      }
    });

    setSaving(true);
    try {
      const u = (currentUser as Record<string, any>) || {};
      const payload = {
        ...form,
        description: stripLegacyEntityBlock(form.description),
        creatorName: entityForm.creatorName || u.name || "Seller",
        creatorEmail: entityForm.creatorEmail || u.email || "seller@realbiz.com",
        creatorPhone: entityForm.creatorPhone || u.phone || u.mobileNo || "01700000000",
        companyName: entityForm.companyName || (entityType === "community" ? "Community Cooperative" : ""),
        userType: entityType,
        nidNumber: entityForm.nidNumber,
        profession: entityForm.profession,
        designation: entityForm.designation,
        memberCount: Number(entityForm.memberCount || 0),
        communityRegNo: entityForm.communityRegNo,
        communityPurpose: entityForm.communityPurpose,
        businessType: entityForm.businessType,
        tradeLicenseNo: entityForm.tradeLicenseNo,
        tinBinNo: entityForm.tinBinNo,
        websiteUrl: entityForm.websiteUrl,
        socialLink: entityForm.socialLink,
        officeAddress: entityForm.officeAddress,
        images: projectImages.map((i) => ({ url: i.url, title: i.title })),
        documents: allDocs,
      };

      if (isEditMode && editProjectId) {
        await updateOwnerProject(editProjectId, payload);
        toast.success(t({ bn: "প্রজেক্ট সফলভাবে আপডেট হয়েছে!", en: "Project updated successfully!" }));
        router.push(`/dashboard/owner/projects/${editProjectId}`);
      } else {
        await createPublicShareProject(payload, projectVideo || undefined);
        setSubmitted(true);
        toast.success(t({ bn: "প্রজেক্ট সাবমিট হয়েছে ও পর্যালোচনার জন্য জমা হয়েছে", en: "Project submitted for Admin review" }));
      }
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t({ bn: "প্রজেক্ট সংরক্ষণ করা যায়নি", en: "Could not save project" }));
    } finally {
      setSaving(false);
    }
  };

  const inputStyle =
    "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20";
  const labelStyle = "block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide";

  const renderUploadCard = (
    slotKey: string,
    title: string,
    subtitle: string,
    isRequired: boolean,
    icon: React.ReactNode,
    accept: string = ".pdf,.doc,.docx,image/jpeg,image/png,image/jpg,.jfif,image/*",
    isMultiple: boolean = false
  ) => {
    const currentFiles = slotFiles[slotKey] || [];
    const hasFiles = currentFiles.length > 0;

    return (
      <div
        key={slotKey}
        className={`group relative flex flex-col justify-between rounded-2xl border p-5 transition duration-200 ${
          hasFiles
            ? "border-emerald-400 bg-emerald-50/25 shadow-xs"
            : isRequired
            ? "border-slate-300 bg-slate-50/70 hover:border-emerald-300 hover:bg-slate-50"
            : "border-dashed border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`grid h-8.5 w-8.5 shrink-0 place-items-center rounded-xl transition ${
                  hasFiles
                    ? "bg-emerald-600 text-white"
                    : isRequired
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {icon}
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug truncate">{title}</h4>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isRequired
                  ? "bg-rose-100 text-rose-700 border border-rose-200"
                  : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              {isRequired ? t({ bn: "আবশ্যক *", en: "Required *" }) : t({ bn: "ঐচ্ছিক", en: "Optional" })}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed mb-4">{subtitle}</p>
        </div>

        <div>
          <label className="block cursor-pointer">
            <input
              type="file"
              multiple={isMultiple}
              accept={accept}
              onChange={(e) => handleSlotFiles(slotKey, title, e.target.files, isMultiple)}
              className="block w-full text-xs text-slate-500 file:mr-2.5 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
            />
          </label>

          {hasFiles && (
            <div className="mt-3 space-y-2 border-t border-slate-200/60 pt-2.5">
              {currentFiles.map((fileItem, idx) => (
                <div
                  key={`${slotKey}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200/70 bg-white px-2.5 py-1.5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {isImageAsset(fileItem) ? (
                      <img
                        src={fileItem.url}
                        alt={fileItem.fileName}
                        className="h-7 w-7 shrink-0 rounded-md object-cover border border-slate-200"
                      />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    <span className="truncate text-[11px] font-semibold text-slate-700">
                      {fileItem.fileName || fileItem.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(fileItem)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                    >
                      <Eye className="h-3 w-3" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSingleSlotFile(slotKey, idx)}
                      className="rounded-lg bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-600 hover:bg-rose-100"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loadingEdit) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-600" />
        {t({ bn: "প্রজেক্টের তথ্য লোড হচ্ছে...", en: "Loading project details..." })}
      </div>
    );
  }

  if (submitted) {
    return (
      <main className="bg-slate-50 pb-20 pt-28 min-h-[70vh] flex items-center">
        <div className="mx-auto max-w-xl px-5 text-center">
          <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              {t({ bn: "প্রজেক্ট সফলভাবে জমা হয়েছে!", en: "Project Submitted Successfully!" })}
            </h1>
            <p className="text-sm text-slate-600 mb-6">
              {t({
                bn: "আপনার প্রজেক্টটি অ্যাডমিন রিভিউ করবেন। অনুমোদিত হলে এটি পাবলিক প্রজেক্ট তালিকায় দৃশ্যমান হবে।",
                en: "Your project has been submitted for Admin review. Once approved, it will be published to the public portal.",
              })}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/projects"
                className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
              >
                {t({ bn: "অন্যান্য প্রজেক্ট দেখুন", en: "Browse Projects" })}
              </Link>
              <Link
                href="/dashboard/owner"
                className="rounded-2xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                {t({ bn: "সেলার ড্যাশবোর্ড", en: "Seller Dashboard" })}
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!isLoggedIn && showLoginModal) {
    return (
      <main className="bg-slate-50 pb-20 pt-28 min-h-[75vh] flex items-center justify-center">
        <div className="mx-auto max-w-lg rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4">
            <Lock className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            {t({ bn: "প্রজেক্ট তৈরি করতে লগইন করুন", en: "Sign in to Create a Project" })}
          </h2>
          <p className="mt-2.5 text-sm text-slate-600">
            {t({
              bn: "নতুন প্রজেক্ট জমা দিতে অনুগ্রহ করে আপনার সেলার অ্যাকাউন্টে লগইন অথবা রেজিস্ট্রেশন করুন।",
              en: "Please log in or register as a Seller to submit a new project.",
            })}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <LogIn className="h-4 w-4" />
              {t({ bn: "লগইন করুন", en: "Log In" })}
            </Link>
            <Link
              href="/register?role=seller"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <UserPlus className="h-4 w-4" />
              {t({ bn: "সেলার রেজিস্ট্রেশন", en: "Register as Seller" })}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={inDashboard ? "bg-slate-50/50 pb-12 pt-4" : "bg-slate-50 pb-20 pt-28"}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Link
          href={inDashboard ? "/dashboard/owner" : "/projects"}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          {inDashboard
            ? t({ bn: "সেলার পোর্টালে ফিরে যান", en: "Back to Seller Portal" })
            : t({ bn: "সকল প্রজেক্টে ফিরে যান", en: "Back to projects" })}
        </Link>

        <form onSubmit={submit} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="border-b border-slate-100 pb-6 mb-8">
            <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold uppercase tracking-wider mb-1">
              <ShieldCheck className="h-4 w-4" />
              {isEditMode
                ? t({ bn: "প্রজেক্ট এডিট মোড", en: "Edit Project Mode" })
                : t({ bn: "প্রজেক্ট সাবমিশন পোর্টাল", en: "Project Submission Portal" })}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isEditMode
                ? t({ bn: "প্রজেক্টের তথ্য এডিট ও আপডেট করুন", en: "Edit & Update Project Details" })
                : t({ bn: "নতুন প্রজেক্ট তৈরি ও প্রস্তাব করুন", en: "Create and Submit a New Project" })}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {t({
                bn: "প্রজেক্টের ধরন (Individual / Community / Organization), আয়তন ও ডেভেলপমেন্ট খরচ, বিনিয়োগ কাঠামো ও ডকুমেন্টস যুক্ত করুন।",
                en: "Select project pattern (Individual / Community / Organization), size & development cost, investment structure, and documents.",
              })}
            </p>
          </div>

          {/* ══════════════ ENTITY PATTERN SELECTOR & PROFILE FIELDS ══════════════ */}
          <div className="mb-10 rounded-2xl border border-emerald-100 bg-emerald-50/30 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {t({ bn: "প্রজেক্টের ধরন ও উদ্যোক্তার তথ্য (Entity Pattern)", en: "Entity Pattern & Creator Info" })}
                </h2>
                <p className="text-xs text-slate-500">
                  {t({
                    bn: "রেজিস্ট্রেশন বা প্রোফাইল থেকে তথ্য স্বয়ংক্রিয়ভাবে পূরণ করা হয়েছে, প্রয়োজনে এডিট করতে পারবেন।",
                    en: "Auto-filled from your Seller registration/profile. You can modify any field below.",
                  })}
                </p>
              </div>
              <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                {(
                  [
                    { id: "individual", label: "Individual", icon: <User className="h-3.5 w-3.5" /> },
                    { id: "community", label: "Community", icon: <Users className="h-3.5 w-3.5" /> },
                    { id: "organization", label: "Organization", icon: <Building2 className="h-3.5 w-3.5" /> },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEntityType(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      entityType === tab.id
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={labelStyle}>{t({ bn: "নাম", en: "Creator Name" })}</label>
                <input
                  value={entityForm.creatorName}
                  onChange={(e) => setEntityForm({ ...entityForm, creatorName: e.target.value })}
                  className={inputStyle}
                />
              </div>
              <div>
                <label className={labelStyle}>{t({ bn: "ইমেইল", en: "Email" })}</label>
                <input
                  value={entityForm.creatorEmail}
                  onChange={(e) => setEntityForm({ ...entityForm, creatorEmail: e.target.value })}
                  className={inputStyle}
                />
              </div>
              <div>
                <label className={labelStyle}>{t({ bn: "ফোন নম্বর", en: "Phone" })}</label>
                <input
                  value={entityForm.creatorPhone}
                  onChange={(e) => setEntityForm({ ...entityForm, creatorPhone: e.target.value })}
                  className={inputStyle}
                />
              </div>

              {entityType === "individual" && (
                <>
                  <div>
                    <label className={labelStyle}>NID / Passport No</label>
                    <input
                      value={entityForm.nidNumber}
                      onChange={(e) => setEntityForm({ ...entityForm, nidNumber: e.target.value })}
                      className={inputStyle}
                      placeholder="National ID"
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Profession</label>
                    <input
                      value={entityForm.profession}
                      onChange={(e) => setEntityForm({ ...entityForm, profession: e.target.value })}
                      className={inputStyle}
                      placeholder="e.g. Business Owner"
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Address</label>
                    <input
                      value={entityForm.officeAddress}
                      onChange={(e) => setEntityForm({ ...entityForm, officeAddress: e.target.value })}
                      className={inputStyle}
                      placeholder="Present Address"
                    />
                  </div>
                </>
              )}

              {entityType === "community" && (
                <>
                  <div>
                    <label className={labelStyle}>Community / Society Name</label>
                    <input
                      value={entityForm.companyName}
                      onChange={(e) => setEntityForm({ ...entityForm, companyName: e.target.value })}
                      className={inputStyle}
                      placeholder="Community Name"
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Member Count</label>
                    <input
                      type="number"
                      value={entityForm.memberCount || ""}
                      onChange={(e) => setEntityForm({ ...entityForm, memberCount: Number(e.target.value) })}
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Association Reg No</label>
                    <input
                      value={entityForm.communityRegNo}
                      onChange={(e) => setEntityForm({ ...entityForm, communityRegNo: e.target.value })}
                      className={inputStyle}
                    />
                  </div>
                </>
              )}

              {entityType === "organization" && (
                <>
                  <div>
                    <label className={labelStyle}>Organization Name</label>
                    <input
                      value={entityForm.companyName}
                      onChange={(e) => setEntityForm({ ...entityForm, companyName: e.target.value })}
                      className={inputStyle}
                      placeholder="Company / Organization Name"
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Business Type</label>
                    <input
                      value={entityForm.businessType}
                      onChange={(e) => setEntityForm({ ...entityForm, businessType: e.target.value })}
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Trade License No</label>
                    <input
                      value={entityForm.tradeLicenseNo}
                      onChange={(e) => setEntityForm({ ...entityForm, tradeLicenseNo: e.target.value })}
                      className={inputStyle}
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Website</label>
                    <input
                      value={entityForm.websiteUrl}
                      onChange={(e) => setEntityForm({ ...entityForm, websiteUrl: e.target.value })}
                      className={inputStyle}
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Social / Facebook Link</label>
                    <input
                      value={entityForm.socialLink}
                      onChange={(e) => setEntityForm({ ...entityForm, socialLink: e.target.value })}
                      className={inputStyle}
                      placeholder="https://facebook.com/..."
                    />
                  </div>
                  <div>
                    <label className={labelStyle}>Office Address</label>
                    <input
                      value={entityForm.officeAddress}
                      onChange={(e) => setEntityForm({ ...entityForm, officeAddress: e.target.value })}
                      className={inputStyle}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* ══════════════ EXCEL IMPORT & SAMPLE DOWNLOAD BAR ══════════════ */}
          {!isEditMode && (
            <div className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white shadow-xs">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {t({
                        bn: "Excel ফাইল দিয়ে এক ক্লিকে ফর্ম পূরণ করুন",
                        en: "Auto-Fill Project Form from Excel",
                      })}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {t({
                        bn: "স্যাম্পল এক্সেল ডাউনলোড করে তথ্য পূরণ করুন এবং আপলোড করলে ক্যাটাগরি অনুযায়ী আবশ্যক ফিল্ড যাচাই করে সব ফিল্ড অটো-ফিল হবে।",
                        en: "Download the sample Excel template, fill in your project details, and upload to validate & auto-fill all matching fields.",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => downloadSampleProjectExcel(categories, form.categoryId)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 shadow-2xs hover:bg-emerald-50 transition cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{t({ bn: "স্যাম্পল এক্সেল (.xlsx)", en: "Sample Excel (.xlsx)" })}</span>
                  </button>

                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{t({ bn: "Excel আপলোড করুন", en: "Upload Excel" })}</span>
                    <input
                      type="file"
                      accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        void handleExcelFileUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              {excelImportStatus && (
                <div
                  className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                    excelImportStatus.ok
                      ? "border-emerald-300 bg-white text-emerald-800"
                      : "border-rose-300 bg-rose-50 text-rose-800"
                  }`}
                >
                  <p className="font-bold">{excelImportStatus.message}</p>
                  {excelImportStatus.missing && excelImportStatus.missing.length > 0 && (
                    <ul className="mt-1.5 list-disc pl-5 space-y-0.5 text-[11px] font-medium">
                      {excelImportStatus.missing.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ══════════════ SECTION 1: BASIC INFORMATION ══════════════ */}
          <div className="mb-10">
            <h2 className="mb-5 text-lg font-bold text-slate-900 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                1
              </span>
              {t({ bn: "প্রজেক্টের সাধারণ তথ্য (Basic Information)", en: "Basic Project Information" })}
            </h2>

            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রজেক্টের নাম (Project Name)", en: "Project Name" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  placeholder={t({ bn: "যেমন: ধানমন্ডি কমার্শিয়াল স্কয়ার", en: "e.g., Dhanmondi Commercial Square" })}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রজেক্ট ক্যাটাগরি (Category)", en: "Project Category" })} <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                  className={inputStyle}
                >
                  <option value={0}>{t({ bn: "-- ক্যাটাগরি নির্বাচন করুন --", en: "-- Select Category --" })}</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t({ bn: "লোকেশন (District)", en: "Location (District & Division)" })} <span className="text-rose-500">*</span>
                  </label>
                  {loadingLocations && (
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Loading...
                    </span>
                  )}
                </div>
                <select
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className={inputStyle}
                >
                  <option value="">{t({ bn: "-- জেলা নির্বাচন করুন --", en: "-- Select District --" })}</option>
                  {divisions.map((division) => (
                    <optgroup key={division.id} label={`${division.name} Division (${division.bnName})`}>
                      {division.districts.map((district) => (
                        <option key={district.id} value={`${district.name}, ${division.name}`}>
                          {district.name} ({district.bnName})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className={labelStyle}>
                  {t({ bn: "প্রজেক্টের বিস্তারিত বিবরণ (Overview & Description)", en: "Project Overview & Details" })}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder={t({
                    bn: "প্রজেক্টের অবস্থান, সুবিধা, সম্ভাব্য ভবিষ্যৎ রিটার্ন এবং ব্যবসায়িক পরিকল্পনার বিস্তারিত বিবরণ লিখুন...",
                    en: "Write detailed overview, location advantages, potential returns, and business plans...",
                  })}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={`${inputStyle} min-h-28`}
                />
              </div>
            </div>
          </div>

          {/* ══════════════ SECTION 2: SIZE, DEVELOPMENT RATE & INVESTMENT ══════════════ */}
          <div className="mb-10 border-t border-slate-100 pt-8">
            <h2 className="mb-5 text-lg font-bold text-slate-900 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                2
              </span>
              {t({ bn: "আয়তন, ডেভেলপমেন্ট খরচ ও বিনিয়োগ পরিকল্পনা", en: "Size, Development Cost & Investment" })}
            </h2>

            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className={labelStyle}>
                  {t({ bn: "মোট বিনিয়োগ লক্ষ্য (টাকা)", en: "Total Target (BDT)" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  min={1}
                  type="number"
                  placeholder="5000000"
                  value={form.totalInvestmentAmount || ""}
                  onChange={(e) => handleInvestmentChange("target", Number(e.target.value))}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "মোট শেয়ার সংখ্যা (Total Shares)", en: "Total Shares" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  min={1}
                  type="number"
                  placeholder="100"
                  value={form.totalShares || ""}
                  onChange={(e) => handleInvestmentChange("shares", Number(e.target.value))}
                  className={inputStyle}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t({ bn: "বুকড শেয়ার (Booked Shares)", en: "Booked Shares" })}
                  </label>
                  {form.totalShares > 0 && (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {t({ bn: "এভেইলেবল", en: "Available" })}: {Math.max(0, form.totalShares - Math.max(0, form.bookedShares || 0))}
                    </span>
                  )}
                </div>
                <input
                  min={0}
                  max={form.totalShares || undefined}
                  type="number"
                  placeholder="0"
                  value={form.bookedShares || ""}
                  onChange={(e) => setForm({ ...form, bookedShares: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                  className={inputStyle}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t({ bn: "প্রতি শেয়ারের মূল্য (টাকা)", en: "Price Per Share (BDT)" })} <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {t({ bn: "অটো হিসাব", en: "Auto calculated" })}
                  </span>
                </div>
                <input
                  required
                  min={1}
                  type="number"
                  placeholder="50000"
                  value={form.pricePerShare || ""}
                  onChange={(e) => setForm({ ...form, pricePerShare: Number(e.target.value) })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "ফ্ল্যাট সাইজ / শেয়ার প্রতি আয়তন (Sq. Ft)", en: "Flat Size / Approx. Size (Sq. Ft)" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  min={1}
                  type="number"
                  placeholder="e.g. 2100"
                  value={form.approxSizeSqFt || ""}
                  onChange={(e) => handleApproxDevChange("size", Number(e.target.value))}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রতি স্কোয়ার ফিটের আনুমানিক নির্মাণ ব্যয় (৳)", en: "Approx. Construction Cost / Sq. Ft (BDT)" })}
                </label>
                <input
                  min={0}
                  type="number"
                  placeholder="e.g. 2500"
                  value={form.perSqFtRate || ""}
                  onChange={(e) => handleApproxDevChange("rate", Number(e.target.value))}
                  className={inputStyle}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t({ bn: "নির্মাণ ব্যয় (Construction Cost ৳)", en: "Construction Cost (BDT)" })} <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {t({ bn: "অটো হিসাব", en: "Auto calculated" })}
                  </span>
                </div>
                <input
                  required
                  min={1}
                  type="number"
                  placeholder="e.g. 8400000"
                  value={form.totalApproxCost || ""}
                  onChange={(e) => setForm({ ...form, totalApproxCost: Number(e.target.value) })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "জমির পরিমাণ (Land Size)", en: "Land Size" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. 10 Katha"
                  value={form.landSize}
                  onChange={(e) => setForm({ ...form, landSize: e.target.value })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রস্তাবিত ফ্ল্যাট সংখ্যা (Proposed No. of Flats)", en: "Proposed No. of Flats" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  min={1}
                  type="number"
                  placeholder="e.g. 18"
                  value={form.proposedFlats || ""}
                  onChange={(e) => setForm({ ...form, proposedFlats: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রতি ফ্লোরে অ্যাপার্টমেন্ট (Apartments / Floor)", en: "Apartments per Floor" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  min={1}
                  type="number"
                  placeholder="e.g. 2"
                  value={form.apartmentsPerFloor || ""}
                  onChange={(e) => setForm({ ...form, apartmentsPerFloor: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "জমির মুখ (Land Facing)", en: "Land Facing" })} <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={form.landFacing}
                  onChange={(e) => setForm({ ...form, landFacing: e.target.value })}
                  className={inputStyle}
                >
                  <option value="">{t({ bn: "নির্বাচন করুন", en: "Select Facing" })}</option>
                  <option value="North">North (উত্তর)</option>
                  <option value="South">South (দক্ষিণ)</option>
                  <option value="East">East (পূর্ব)</option>
                  <option value="West">West (পশ্চিম)</option>
                </select>
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "কর্নার প্লট (Corner Plot)", en: "Corner Plot" })} <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={form.cornerPlot}
                  onChange={(e) => setForm({ ...form, cornerPlot: e.target.value })}
                  className={inputStyle}
                >
                  <option value="">{t({ bn: "নির্বাচন করুন", en: "Select Yes / No" })}</option>
                  <option value="Yes">Yes (হ্যাঁ)</option>
                  <option value="No">No (না)</option>
                </select>
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "হ্যান্ডওভারের তারিখ (Handover Date)", en: "Handover Date" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="date"
                  value={form.handoverDate}
                  onChange={(e) => setForm({ ...form, handoverDate: e.target.value })}
                  className={inputStyle}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelStyle}>
                  {t({ bn: "আশেপাশের সুবিধাসমূহ (Near By Facilities)", en: "Near By Facilities" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder={t({ bn: "যেমন: মসজিদ, স্কুল, হাসপাতাল, মেট্রো স্টেশন", en: "e.g. Mosque, School, Hospital, Metro Station" })}
                  value={form.nearbyFacilities}
                  onChange={(e) => setForm({ ...form, nearbyFacilities: e.target.value })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "সর্বনিম্ন বিনিয়োগ (টাকা)", en: "Minimum Investment (BDT)" })}
                </label>
                <input
                  min={0}
                  type="number"
                  placeholder="50000"
                  value={form.minimumInvestment || ""}
                  onChange={(e) => setForm({ ...form, minimumInvestment: Number(e.target.value) })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রত্যাশিত বাৎসরিক রিটার্ন (%)", en: "Expected Return (%)" })}
                </label>
                <input
                  min={0}
                  max={100}
                  step="0.1"
                  type="number"
                  placeholder="0 (Optional)"
                  value={form.expectedAnnualReturn ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, expectedAnnualReturn: e.target.value === "" ? 0 : Number(e.target.value) })
                  }
                  className={inputStyle}
                />
              </div>

              <div className="hidden md:block" />

              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রজেক্ট শুরুর তারিখ (Start Date)", en: "Start Date" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>
                  {t({ bn: "প্রজেক্ট সমাপ্তির তারিখ (End Date)", en: "End Date" })} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* ══════════════ SECTION 3: PROJECT MEDIA & DOCUMENTS ══════════════ */}
          <div className="mb-10 border-t border-slate-100 pt-8">
            <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                    3
                  </span>
                  {t({ bn: "প্রজেক্টের ছবি ও কাগজপত্র (Media & Documents)", en: "Project Media & Documents" })}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {t({
                    bn: "PDF, ছবি এবং ঐচ্ছিক ২০০ এমবি পর্যন্ত ভিডিও আপলোড করতে পারবেন।",
                    en: "Upload PDFs, images, and an optional video up to 200 MB.",
                  })}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-100">
                <FileCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>{t({ bn: isEditMode ? "মোট ৪টি কার্ড" : "মোট ৫টি কার্ড", en: isEditMode ? "Total 4 Cards" : "Total 5 Cards" })}</span>
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {renderUploadCard(
                "projectImages",
                t({ bn: "১. প্রজেক্টের ছবি সমূহ (Project Images)", en: "1. Project Images (Multiple)" }),
                t({
                  bn: "উচ্চমানের প্রজেক্ট বা সাইটের ছবি যুক্ত করুন (JPEG, PNG, JFIF, JPG)। একাধিক ছবি নির্বাচন করা যাবে।",
                  en: "Upload project & site photos (JPEG, PNG, JFIF, JPG). Multiple files allowed.",
                }),
                !isEditMode,
                <ImagePlus className="h-4 w-4" />,
                "image/jpeg,image/png,image/jpg,.jfif,image/*",
                true
              )}

              {renderUploadCard(
                "brochureDoc",
                t({ bn: "২. প্রজেক্ট ব্রোশিউর ও প্রসপেক্টাস (Brochure)", en: "2. Project Brochure / Proposal" }),
                t({
                  bn: "প্রজেক্টের পরিচিতি ব্রোশিউর, প্রেজেন্টেশন বা পিচ ডেক ফাইল যুক্ত করুন (PDF, JPEG, PNG, JFIF)।",
                  en: "Attach project brochure, prospectus or proposal document (PDF, Images).",
                }),
                false,
                <FileText className="h-4 w-4" />,
                "application/pdf,.pdf,image/jpeg,image/png,image/jpg,.jfif"
              )}

              {renderUploadCard(
                "legalDoc",
                t({ bn: "৩. অনুমোদন ও আইনি কাগজপত্র (Legal Clearances)", en: "3. Legal Approvals & Clearances" }),
                t({
                  bn: "প্রজেক্ট সংক্রান্ত অনুমোদন, পরিবেশ ছাড়পত্র, রাজউক/পৌরসভা প্ল্যান বা দলিল কপি (PDF/ছবি)।",
                  en: "Govt / municipal approval letters, clearance certificates, or land documents (PDF/Images).",
                }),
                false,
                <ShieldCheck className="h-4 w-4" />,
                "application/pdf,.pdf,image/jpeg,image/png,image/jpg,.jfif",
                true
              )}

              {renderUploadCard(
                "otherDocs",
                t({ bn: "৪. অন্যান্য সহায়ক নথি (Other Documents)", en: "4. Other Supporting Documents" }),
                t({
                  bn: "আর্থিক অনুমান, অডিট রিপোর্ট, লিজ চুক্তি বা অন্যান্য সহায়ক ফাইল যুক্ত করুন (PDF/ছবি)।",
                  en: "Financial projections, audit reports, lease agreements, or other supporting files.",
                }),
                false,
                <Briefcase className="h-4 w-4" />,
                "application/pdf,.pdf,image/jpeg,image/png,image/jpg,.jfif",
                true
              )}

              {!isEditMode && (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:bg-slate-50/50">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-100 text-slate-600">
                        <Video className="h-4 w-4" />
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">
                        {t({ bn: "প্রজেক্ট ভিডিও", en: "Project Video" })}
                      </h3>
                    </div>
                    <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {t({ bn: "ঐচ্ছিক", en: "Optional" })}
                    </span>
                  </div>
                  <p className="mb-4 text-[11px] leading-relaxed text-slate-500">
                    {t({
                      bn: "ভিডিও ফাইল আপলোড করুন (সর্বোচ্চ ২০০ এমবি)।",
                      en: "Upload a video file (maximum 200 MB).",
                    })}
                  </p>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleProjectVideoChange}
                    className="block w-full text-xs text-slate-500 file:mr-2.5 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                  {projectVideo && (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-2.5">
                      <span className="flex min-w-0 items-center gap-1 truncate text-[11px] font-semibold text-emerald-700">
                        <Check className="h-3 w-3 shrink-0" />
                        <span className="truncate">{projectVideo.name}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setProjectVideo(null)}
                        className="shrink-0 text-[11px] font-semibold text-rose-500 hover:underline"
                      >
                        {t({ bn: "মুছুন", en: "Remove" })}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-8 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditMode
                ? t({ bn: "আপডেট সংরক্ষণ করুন", en: "Save Updated Project" })
                : t({ bn: "প্রজেক্ট সাবমিট করুন", en: "Submit Project for Review" })}
            </button>
          </div>
        </form>
      </div>

      {/* File & Image Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900">
                  {previewItem.fileName || previewItem.title}
                </h3>
                <p className="text-[11px] text-slate-500">File Preview</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewItem.url}
                  download={previewItem.fileName || "document"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="bg-slate-50 p-4">
              {isPdfAsset(previewItem) ? (
                <iframe
                  src={previewItem.url}
                  title={previewItem.fileName}
                  className="h-[72vh] w-full rounded-xl border border-slate-200 bg-white"
                />
              ) : isImageAsset(previewItem) ? (
                <img
                  src={previewItem.url}
                  alt={previewItem.fileName}
                  className="mx-auto max-h-[72vh] w-auto rounded-xl object-contain"
                />
              ) : (
                <div className="py-16 text-center text-sm text-slate-600">
                  <FileText className="mx-auto mb-3 h-10 w-10 text-slate-400" />
                  Preview not supported for this file format. Use the Download button above.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
