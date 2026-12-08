"use client";

import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import {
  ImageIcon,
  Upload,
  Link as LinkIcon,
  RotateCcw,
  Check,
  Sparkles,
  Layers,
  Building2,
  CheckCircle2,
  Search,
  Palette,
  MessageSquareQuote,
  Plus,
  Trash2,
} from "lucide-react";
import {
  BASE_GLOBAL_DEFAULT_IMAGE,
  PRESET_DEFAULT_IMAGES,
  CATEGORY_DEFAULT_IMAGES,
  getAdminCustomDefaultImage,
  getAdminCategoryDefaultImages,
  setAdminCustomDefaultImage,
  setAdminCategoryDefaultImages,
  resetAdminDefaultImages,
  DEFAULT_IMAGE_CHANGED_EVENT,
  compressImageFileToDataUrl,
  getProjectDefaultImage,
} from "@/lib/project-defaults";
import {
  applyDefaultImageToEmptyProjects,
  getProjects,
  updateAdminProjectThumbnail,
  updateAdminSiteSettings,
  uploadSiteSettingFile,
  type ShareProjectRecord,
} from "@/lib/admin-share-project-api";
import {
  applyOwnerDefaultImageToEmptyApi,
  clearSiteSettingsClientCache,
  DEFAULT_EXPERIENCE_STATS,
  DEFAULT_LANDING_HERO_TEXT,
  DEFAULT_LANDING_SECTION_COLORS,
  DEFAULT_TESTIMONIALS,
  getOwnerProjects,
  getPublicSiteSettings,
  HERO_IMAGE_CHANGED_EVENT,
  SITE_SETTINGS_CHANGED_EVENT,
  updateOwnerProjectThumbnailApi,
  type ExperienceStat,
  type LandingHeroText,
  type LandingSectionColorKey,
  type PricingDisplayMode,
  type Testimonial,
} from "@/lib/share-project-api";
import { getStoredUser } from "@/lib/admin-auth/adminAuthStorage";
import { useLang } from "@/lib/i18n";
import { showAlert } from "@/lib/swal";
import { ChangePasswordCard } from "@/components/dashboard/ChangePasswordCard";

export function AdminProjectImageSettings() {
  const { t } = useLang();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentGlobal, setCurrentGlobal] = useState<string>(BASE_GLOBAL_DEFAULT_IMAGE);
  const [inputUrl, setInputUrl] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>(BASE_GLOBAL_DEFAULT_IMAGE);
  const [categoryOverrides, setCategoryOverrides] = useState<Record<string, string>>({});
  const [projectsList, setProjectsList] = useState<ShareProjectRecord[]>([]);
  const [projectThumbInputs, setProjectThumbInputs] = useState<Record<string, string>>({});
  const [savingProjectUuid, setSavingProjectUuid] = useState<string | null>(null);
  const [applyingDefaults, setApplyingDefaults] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [activeSettingSection, setActiveSettingSection] = useState<string>("landing-hero");
  const [landingHeroImages, setLandingHeroImages] = useState<string[]>(["/image/images6.jpg"]);
  const [landingHeroImageInput, setLandingHeroImageInput] = useState<string>("");
  const [savingLandingHeroImages, setSavingLandingHeroImages] = useState(false);
  const [landingHeroText, setLandingHeroText] = useState<LandingHeroText>({ ...DEFAULT_LANDING_HERO_TEXT });
  const [savingLandingHeroText, setSavingLandingHeroText] = useState(false);

  const [heroImageInput, setHeroImageInput] = useState<string>("");
  const [heroImagePreview, setHeroImagePreview] = useState<string>("/image/images1.jpg");
  const [heroSliderImages, setHeroSliderImages] = useState<string[]>([]);
  const [savingHeroImage, setSavingHeroImage] = useState(false);

  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryImageInput, setGalleryImageInput] = useState<string>("");
  const [savingGalleryImages, setSavingGalleryImages] = useState(false);

  const [introVideo, setIntroVideo] = useState<string>("");
  const [introVideoInput, setIntroVideoInput] = useState<string>("");
  const [savingIntroVideo, setSavingIntroVideo] = useState(false);

  const [trustedDeveloperImage, setTrustedDeveloperImage] = useState<string>("");
  const [trustedDeveloperImageInput, setTrustedDeveloperImageInput] = useState<string>("");
  const [savingTrustedDeveloperImage, setSavingTrustedDeveloperImage] = useState(false);

  const [investIntroImage, setInvestIntroImage] = useState<string>("");
  const [investIntroImageInput, setInvestIntroImageInput] = useState<string>("");
  const [savingInvestIntroImage, setSavingInvestIntroImage] = useState(false);

  const [inquiryImage, setInquiryImage] = useState<string>("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [inquiryImageInput, setInquiryImageInput] = useState<string>("");
  const [savingInquiryImage, setSavingInquiryImage] = useState(false);

  const [experienceStats, setExperienceStats] = useState<ExperienceStat[]>([...DEFAULT_EXPERIENCE_STATS]);
  const [savingExperienceStats, setSavingExperienceStats] = useState(false);

  const [testimonials, setTestimonials] = useState<Testimonial[]>([...DEFAULT_TESTIMONIALS]);
  const [savingTestimonials, setSavingTestimonials] = useState(false);

  const [partnerLogos, setPartnerLogos] = useState<string[]>([]);
  const [partnerLogoInput, setPartnerLogoInput] = useState<string>("");
  const [savingPartnerLogos, setSavingPartnerLogos] = useState(false);

  const [siteLogoInput, setSiteLogoInput] = useState<string>("");
  const [siteLogoPreview, setSiteLogoPreview] = useState<string>("/image/logo.jpeg");
  const [contactPhone, setContactPhone] = useState<string>("01897621295");
  const [contactEmail, setContactEmail] = useState<string>("malikana@gmail.com");
  const [contactAddress, setContactAddress] = useState<string>("গুলশান-২, ঢাকা ১২১২, বাংলাদেশ");
  const [contactAddressEn, setContactAddressEn] = useState<string>("Gulshan-2, Dhaka 1212, Bangladesh");
  const [savingBranding, setSavingBranding] = useState(false);

  const [landingColors, setLandingColors] = useState<Record<LandingSectionColorKey, string>>({
    ...DEFAULT_LANDING_SECTION_COLORS,
  });
  const [savingLandingColors, setSavingLandingColors] = useState(false);

  const [pricingDisplayMode, setPricingDisplayMode] = useState<PricingDisplayMode>("both");
  const [savingPricingDisplay, setSavingPricingDisplay] = useState(false);

  const [projectsBannerInput, setProjectsBannerInput] = useState<string>("");
  const [projectsBannerPreview, setProjectsBannerPreview] = useState<string>("/image/images1.jpg");
  const [savingProjectsBanner, setSavingProjectsBanner] = useState(false);

  const isAdminUser = () => {
    const u = getStoredUser() as any;
    const role = String(u?.role || "").toLowerCase();
    return role === "super_admin" || role === "admin" || role === "super-admin";
  };

  const loadProjectsForImages = async () => {
    try {
      let list: ShareProjectRecord[] = [];
      if (isAdminUser()) {
        list = await getProjects({ limit: 100 });
      } else {
        const res = await getOwnerProjects(undefined, 1, 100);
        list = Array.isArray(res?.data) ? (res.data as unknown as ShareProjectRecord[]) : [];
      }
      setProjectsList(list);
      const map: Record<string, string> = {};
      for (const p of list) {
        if (p.uuid) map[p.uuid] = String(p.thumbnailUrl || "");
      }
      setProjectThumbInputs(map);
    } catch {}
  };

  useEffect(() => {
    void loadProjectsForImages();
    if (isAdminUser()) {
      void getPublicSiteSettings(true).then((res) => {
        const url = res?.heroImageUrl || "/image/images1.jpg";
        setHeroImagePreview(url);
        setHeroImageInput("");
        setHeroSliderImages(Array.isArray(res?.heroSliderImages) ? res.heroSliderImages.slice(0, 5) : [url]);
        setLandingHeroImages(
          Array.isArray(res?.landingHeroImages) && res.landingHeroImages.length > 0
            ? res.landingHeroImages.slice(0, 5)
            : ["/image/images6.jpg"],
        );
        if (res?.landingHeroText) {
          setLandingHeroText({
            ...DEFAULT_LANDING_HERO_TEXT,
            ...res.landingHeroText,
          });
        }
        setGalleryImages(Array.isArray(res?.galleryImages) ? res.galleryImages.slice(0, 12) : []);
        setIntroVideo(typeof res?.introVideo === "string" ? res.introVideo : "");
        setIntroVideoInput(typeof res?.introVideo === "string" ? res.introVideo : "");
        setTrustedDeveloperImage(typeof res?.trustedDeveloperImage === "string" ? res.trustedDeveloperImage : "");
        setTrustedDeveloperImageInput(typeof res?.trustedDeveloperImage === "string" ? res.trustedDeveloperImage : "");
        setInvestIntroImage(typeof res?.investIntroImage === "string" ? res.investIntroImage : "");
        setInvestIntroImageInput(typeof res?.investIntroImage === "string" ? res.investIntroImage : "");
        setInquiryImage(typeof res?.inquiryImage === "string" ? res.inquiryImage : "");
        setInquiryImageInput(typeof res?.inquiryImage === "string" ? res.inquiryImage : "");
        setExperienceStats(
          Array.isArray(res?.experienceStats) && res.experienceStats.length > 0
            ? res.experienceStats.slice(0, 4)
            : [...DEFAULT_EXPERIENCE_STATS],
        );
        setTestimonials(
          Array.isArray(res?.testimonials) && res.testimonials.length > 0
            ? res.testimonials.slice(0, 6)
            : [...DEFAULT_TESTIMONIALS],
        );
        setPartnerLogos(Array.isArray(res?.partnerLogos) ? res.partnerLogos.slice(0, 30) : []);
        const logo = res?.siteLogoUrl || "/image/logo.jpeg";
        setSiteLogoPreview(logo);
        setSiteLogoInput(logo === "/image/logo.jpeg" ? "" : logo);
        if (res?.contactPhone) setContactPhone(res.contactPhone);
        if (res?.contactEmail) setContactEmail(res.contactEmail);
        if (res?.contactAddress) setContactAddress(res.contactAddress);
        if (res?.contactAddressEn) setContactAddressEn(res.contactAddressEn);
        if (res?.landingSectionColors) {
          setLandingColors({
            ...DEFAULT_LANDING_SECTION_COLORS,
            ...res.landingSectionColors,
          });
        }
        if (res?.pricingDisplayMode) {
          setPricingDisplayMode(res.pricingDisplayMode);
        }
        const pBanner = res?.projectsBannerImageUrl || "/image/images1.jpg";
        setProjectsBannerPreview(pBanner);
        setProjectsBannerInput(pBanner === "/image/images1.jpg" ? "" : pBanner);
      });
    }
  }, []);

  async function handleSaveLandingHeroImages(nextImages: string[]) {
    const cleaned = nextImages.map((u) => u.trim()).filter(Boolean).slice(0, 5);
    setSavingLandingHeroImages(true);
    try {
      const res: any = await updateAdminSiteSettings({ landingHeroImages: cleaned });
      const data = res?.data || res || {};
      const updated = Array.isArray(data?.landingHeroImages) && data.landingHeroImages.length > 0
        ? data.landingHeroImages.slice(0, 5)
        : ["/image/images6.jpg"];
      setLandingHeroImages(updated);
      setLandingHeroImageInput("");
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "ল্যান্ডিং হিরো ইমেজ সফলভাবে আপডেট হয়েছে!",
          en: "Landing hero images updated successfully!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update landing hero images");
    } finally {
      setSavingLandingHeroImages(false);
    }
  }

  async function handleSaveLandingHeroText() {
    setSavingLandingHeroText(true);
    try {
      const res: any = await updateAdminSiteSettings({ landingHeroText });
      const data = res?.data || res || {};
      if (data?.landingHeroText) {
        setLandingHeroText({ ...DEFAULT_LANDING_HERO_TEXT, ...data.landingHeroText });
      }
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "হিরো সেকশনের টেক্সট সফলভাবে আপডেট হয়েছে!",
          en: "Landing hero text updated successfully!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update landing hero text");
    } finally {
      setSavingLandingHeroText(false);
    }
  }

  async function handleSaveProjectsBanner(overrideUrl?: string) {
    const val = overrideUrl !== undefined ? overrideUrl : projectsBannerInput.trim();
    setSavingProjectsBanner(true);
    try {
      const res: any = await updateAdminSiteSettings({ projectsBannerImageUrl: val });
      const data = res?.data || res || {};
      const updatedUrl = data?.projectsBannerImageUrl || "/image/images1.jpg";
      setProjectsBannerPreview(updatedUrl);
      setProjectsBannerInput(updatedUrl === "/image/images1.jpg" ? "" : updatedUrl);
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "প্রজেক্ট পেজের ব্যানার ছবি আপডেট হয়েছে!",
          en: "Projects page banner image updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update projects banner image");
    } finally {
      setSavingProjectsBanner(false);
    }
  }

  async function handleSavePricingDisplayMode(modeToSave?: PricingDisplayMode) {
    const mode = modeToSave || pricingDisplayMode;
    setSavingPricingDisplay(true);
    try {
      await updateAdminSiteSettings({ pricingDisplayMode: mode });
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "প্রাইসিং সেকশন প্রদর্শন সেটিংস সেভ হয়েছে!",
          en: "Pricing display settings saved!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to save pricing display mode");
    } finally {
      setSavingPricingDisplay(false);
    }
  }

  async function handleSaveLandingColors(nextColors?: Record<LandingSectionColorKey, string>) {
    const payload = nextColors || landingColors;
    setSavingLandingColors(true);
    try {
      await updateAdminSiteSettings({ landingSectionColors: payload });
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "ল্যান্ডিং পেজের সেকশন কালার সেভ হয়েছে!",
          en: "Landing section colors saved!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to save landing section colors");
    } finally {
      setSavingLandingColors(false);
    }
  }

  async function handleSaveHeroSlider(nextSlides: string[]) {
    const cleaned = nextSlides.map((s) => s.trim()).filter(Boolean).slice(0, 5);
    setSavingHeroImage(true);
    try {
      const res: any = await updateAdminSiteSettings({
        heroSliderImages: cleaned,
        heroImageUrl: cleaned[0] || "",
      });
      const data = res?.data || res || {};
      const updatedSlides = Array.isArray(data.heroSliderImages) && data.heroSliderImages.length > 0
        ? data.heroSliderImages
        : ["/image/images1.jpg"];
      setHeroSliderImages(updatedSlides);
      setHeroImagePreview(updatedSlides[0]);
      setHeroImageInput("");
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(HERO_IMAGE_CHANGED_EVENT));
      toast.success(
        t({
          bn: "ল্যান্ডিং পেজের হিরো স্লাইডার ইমেজ আপডেট হয়েছে!",
          en: "Landing page hero slider images updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update hero slider images");
    } finally {
      setSavingHeroImage(false);
    }
  }

  async function handleSaveGalleryImages(nextImages: string[]) {
    const cleaned = nextImages.map((s) => s.trim()).filter(Boolean).slice(0, 12);
    setSavingGalleryImages(true);
    try {
      const res: any = await updateAdminSiteSettings({ galleryImages: cleaned });
      const data = res?.data || res || {};
      const updated = Array.isArray(data.galleryImages) ? data.galleryImages : [];
      setGalleryImages(updated);
      setGalleryImageInput("");
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "ল্যান্ডিং পেজের গ্যালারি ইমেজ আপডেট হয়েছে!",
          en: "Landing page gallery images updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update gallery images");
    } finally {
      setSavingGalleryImages(false);
    }
  }

  async function handleSaveIntroVideo(overrideUrl?: string) {
    const val = overrideUrl !== undefined ? overrideUrl : introVideoInput.trim();
    setSavingIntroVideo(true);
    try {
      const res: any = await updateAdminSiteSettings({ introVideo: val });
      const data = res?.data || res || {};
      const updated = typeof data?.introVideo === "string" ? data.introVideo : val;
      setIntroVideo(updated);
      setIntroVideoInput(updated);
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "পরিচিতি ভিডিও আপডেট হয়েছে!",
          en: "Intro video updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update intro video");
    } finally {
      setSavingIntroVideo(false);
    }
  }

  async function handleSaveTrustedDeveloperImage(overrideUrl?: string) {
    const val = overrideUrl !== undefined ? overrideUrl : trustedDeveloperImageInput.trim();
    setSavingTrustedDeveloperImage(true);
    try {
      const res: any = await updateAdminSiteSettings({ trustedDeveloperImage: val });
      const data = res?.data || res || {};
      const updated = typeof data?.trustedDeveloperImage === "string" ? data.trustedDeveloperImage : val;
      setTrustedDeveloperImage(updated);
      setTrustedDeveloperImageInput(updated);
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "ট্রাস্টেড ডেভেলপার ছবি আপডেট হয়েছে!",
          en: "Trusted developer image updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update trusted developer image");
    } finally {
      setSavingTrustedDeveloperImage(false);
    }
  }

  async function handleSaveInvestIntroImage(overrideUrl?: string) {
    const val = overrideUrl !== undefined ? overrideUrl : investIntroImageInput.trim();
    setSavingInvestIntroImage(true);
    try {
      const res: any = await updateAdminSiteSettings({ investIntroImage: val });
      const data = res?.data || res || {};
      const updated = typeof data?.investIntroImage === "string" ? data.investIntroImage : val;
      setInvestIntroImage(updated);
      setInvestIntroImageInput(updated);
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "বিনিয়োগ পরিচিতি ছবি আপডেট হয়েছে!",
          en: "Invest intro image updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update invest intro image");
    } finally {
      setSavingInvestIntroImage(false);
    }
  }

  async function handleSaveInquiryImage(overrideUrl?: string) {
    const val = overrideUrl !== undefined ? overrideUrl : inquiryImageInput.trim();
    setSavingInquiryImage(true);
    try {
      const res: any = await updateAdminSiteSettings({ inquiryImage: val });
      const data = res?.data || res || {};
      const updated = typeof data?.inquiryImage === "string" ? data.inquiryImage : val;
      setInquiryImage(updated);
      setInquiryImageInput(updated);
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "অনুরোধ ছবি আপডেট হয়েছে!",
          en: "Inquiry image updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update inquiry image");
    } finally {
      setSavingInquiryImage(false);
    }
  }


  // File chooser for the URL-only site-setting fields. URL input stays as
  // is — choosing a file only uploads it and puts the returned URL into
  // the field (and its preview); Save still stores it like a typed URL.
  async function handleSiteMediaFile(
    field: "introVideo" | "trustedDeveloperImage" | "investIntroImage" | "inquiryImage",
    file: File,
    setInput: (v: string) => void,
    setCurrent?: (v: string) => void,
  ) {
    const isVideo = field === "introVideo";
    const okType = isVideo
      ? /^video\/(mp4|webm|quicktime)$/.test(file.type) || /\.mov$/i.test(file.name)
      : file.type.startsWith("image/");
    const maxSize = isVideo ? 200 * 1024 * 1024 : 10 * 1024 * 1024;
    if (!okType) {
      toast.error(
        t({
          bn: isVideo ? "শুধু mp4 / webm / mov ভিডিও ফাইল দিন।" : "শুধু ছবির ফাইল দিন (JPG / PNG / WebP)।",
          en: isVideo ? "Only mp4 / webm / mov video files are allowed." : "Only image files are allowed (JPG / PNG / WebP).",
        }),
      );
      return;
    }
    if (file.size > maxSize) {
      toast.error(
        t({
          bn: isVideo ? "ভিডিও ফাইল ২০০MB-এর বেশি হতে পারবে না।" : "ছবির ফাইল ১০MB-এর বেশি হতে পারবে না।",
          en: isVideo ? "Video must be 200MB or less." : "Image must be 10MB or less.",
        }),
      );
      return;
    }
    setUploadingField(field);
    try {
      const res = await uploadSiteSettingFile(file);
      const publicUrl = res?.publicUrl || res?.url || "";
      if (!publicUrl) throw new Error("Upload failed");
      setInput(publicUrl);
      if (setCurrent) setCurrent(publicUrl);
      toast.success(
        t({
          bn: "ফাইল আপলোড হয়েছে — সেভ করলে ল্যান্ডিংয়ে দেখাবে।",
          en: "File uploaded — save to show it on the landing page.",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "আপলোড হয়নি / Upload failed");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSaveExperienceStats(nextStats: ExperienceStat[]) {
    const cleaned = nextStats.slice(0, 4).map((s) => ({
      valueBn: String(s.valueBn || "").trim(),
      valueEn: String(s.valueEn || "").trim(),
      labelBn: String(s.labelBn || "").trim(),
      labelEn: String(s.labelEn || "").trim(),
    }));
    setSavingExperienceStats(true);
    try {
      const res: any = await updateAdminSiteSettings({ experienceStats: cleaned });
      const data = res?.data || res || {};
      const updated =
        Array.isArray(data.experienceStats) && data.experienceStats.length > 0
          ? (data.experienceStats as ExperienceStat[])
          : cleaned;
      setExperienceStats(updated.slice(0, 4));
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "অভিজ্ঞতা সেকশনের স্ট্যাট আপডেট হয়েছে!",
          en: "Experience section stats updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update experience stats");
    } finally {
      setSavingExperienceStats(false);
    }
  }

  async function handleSaveTestimonials(nextItems: Testimonial[]) {
    const cleaned = nextItems.slice(0, 6).map((s) => ({
      nameBn: String(s.nameBn || "").trim(),
      nameEn: String(s.nameEn || "").trim(),
      roleBn: String(s.roleBn || "").trim(),
      roleEn: String(s.roleEn || "").trim(),
      quoteBn: String(s.quoteBn || "").trim(),
      quoteEn: String(s.quoteEn || "").trim(),
      rating: typeof s.rating === "number" && Number.isFinite(s.rating) ? Math.min(5, Math.max(1, Math.round(s.rating))) : 5,
      avatarGradient: String(s.avatarGradient || "").trim() || "from-emerald-400 to-teal-500",
    }));
    setSavingTestimonials(true);
    try {
      const res: any = await updateAdminSiteSettings({ testimonials: cleaned });
      const data = res?.data || res || {};
      const updated =
        Array.isArray(data.testimonials) && data.testimonials.length > 0
          ? (data.testimonials as Testimonial[])
          : cleaned.length > 0
            ? cleaned
            : [...DEFAULT_TESTIMONIALS];
      setTestimonials(updated.slice(0, 6));
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "টেস্টিমোনিয়াল আপডেট হয়েছে!",
          en: "Testimonials updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update testimonials");
    } finally {
      setSavingTestimonials(false);
    }
  }

  async function handleSavePartnerLogos(nextLogos: string[]) {
    const cleaned = nextLogos.map((s) => s.trim()).filter(Boolean).slice(0, 30);
    setSavingPartnerLogos(true);
    try {
      const res: any = await updateAdminSiteSettings({ partnerLogos: cleaned });
      const data = res?.data || res || {};
      const updated = Array.isArray(data.partnerLogos) ? data.partnerLogos : [];
      setPartnerLogos(updated);
      setPartnerLogoInput("");
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "পার্টনার নেটওয়ার্ক লোগো আপডেট হয়েছে!",
          en: "Partner network logos updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update partner logos");
    } finally {
      setSavingPartnerLogos(false);
    }
  }

  async function handleSaveBrandingAndContact(overrideLogo?: string) {
    setSavingBranding(true);
    try {
      const payload = {
        ...(overrideLogo !== undefined ? { siteLogoUrl: overrideLogo } : siteLogoInput.trim() ? { siteLogoUrl: siteLogoInput.trim() } : {}),
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim(),
        contactAddress: contactAddress.trim(),
        contactAddressEn: contactAddressEn.trim(),
      };
      const res: any = await updateAdminSiteSettings(payload);
      const data = res?.data || res || {};
      if (data.siteLogoUrl) setSiteLogoPreview(data.siteLogoUrl);
      if (overrideLogo === "") setSiteLogoInput("");
      clearSiteSettingsClientCache();
      window.dispatchEvent(new Event(SITE_SETTINGS_CHANGED_EVENT));
      toast.success(
        t({
          bn: "লোগো, ফুটার ও কন্টাক্ট তথ্য আপডেট হয়েছে!",
          en: "Site logo, footer & contact info updated!",
        }),
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update site branding & contact info");
    } finally {
      setSavingBranding(false);
    }
  }

  async function handleApplyDefaultToEmptyProjects() {
    const confirmed = await showAlert.confirm(
      t({ bn: "ছবিবিহীন প্রজেক্টে ডিফল্ট ছবি সেট করবেন?", en: "Apply Default Image to Image-less Projects?" }),
      t({
        bn: "যেসব প্রজেক্টে আগে থেকেই ছবি দেওয়া আছে সেগুলো পরিবর্তন হবে না। শুধুমাত্র ছবি ছাড়া প্রজেক্টগুলোতে ডিফল্ট ছবি সেট হবে।",
        en: "Projects that already have a dynamic image will NOT be modified. Only projects with no image will receive this default image.",
      }),
      t({ bn: "হ্যাঁ, অ্যাপ্লাই করুন", en: "Yes, Apply" }),
      "#059669",
    );
    if (!confirmed) return;
    setApplyingDefaults(true);
    try {
      const res: any = isAdminUser()
        ? await applyDefaultImageToEmptyProjects(previewUrl || BASE_GLOBAL_DEFAULT_IMAGE)
        : await applyOwnerDefaultImageToEmptyApi(previewUrl || BASE_GLOBAL_DEFAULT_IMAGE);
      const count = Number(res?.data?.updatedCount ?? res?.updatedCount ?? 0);
      await showAlert.success(
        t({ bn: "সম্পন্ন!", en: "Applied!" }),
        t({
          bn: `${count}টি ছবিবিহীন প্রজেক্টে ডিফল্ট ছবি সেট করা হয়েছে।`,
          en: `Default image applied to ${count} projects that had no image.`,
        }),
      );
      await loadProjectsForImages();
    } catch (err: any) {
      await showAlert.error("Error", err?.message || "Failed to apply default image");
    } finally {
      setApplyingDefaults(false);
    }
  }

  async function handleSaveSingleProjectImage(uuid: string, nextUrl: string) {
    setSavingProjectUuid(uuid);
    try {
      if (isAdminUser()) {
        await updateAdminProjectThumbnail(uuid, nextUrl);
      } else {
        await updateOwnerProjectThumbnailApi(uuid, nextUrl);
      }
      await showAlert.success(
        t({ bn: "ছবি আপডেট হয়েছে", en: "Image Updated!" }),
        t({ bn: "প্রজেক্টের ছবি সফলভাবে সেভ করা হয়েছে।", en: "Project image saved successfully." }),
      );
      await loadProjectsForImages();
    } catch (err: any) {
      await showAlert.error("Error", err?.message || "Failed to update project image");
    } finally {
      setSavingProjectUuid(null);
    }
  }
  const [activeTab, setActiveTab] = useState<"preset" | "url" | "upload" | "categories">("preset");
  const [isSavedCustom, setIsSavedCustom] = useState(false);

  const loadSettings = () => {
    const custom = getAdminCustomDefaultImage();
    const active = custom || BASE_GLOBAL_DEFAULT_IMAGE;
    setCurrentGlobal(active);
    setPreviewUrl(active);
    setInputUrl(custom || "");
    setIsSavedCustom(Boolean(custom));
    setCategoryOverrides(getAdminCategoryDefaultImages());
  };

  useEffect(() => {
    loadSettings();
    const handleUpdate = () => loadSettings();
    window.addEventListener(DEFAULT_IMAGE_CHANGED_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener(DEFAULT_IMAGE_CHANGED_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const handleApplyPreset = (url: string) => {
    setPreviewUrl(url);
    setInputUrl(url);
    setAdminCustomDefaultImage(url);
    setIsSavedCustom(true);
    toast.success(
      t({
        bn: "ডিফল্ট প্রজেক্ট ছবি হিসেবে প্রিসেট সেট করা হয়েছে!",
        en: "Preset set as default project image!",
      }),
    );
  };

  const handleSaveUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputUrl.trim()) {
      toast.error(
        t({
          bn: "অনুগ্রহ করে একটি বৈধ ইমেজ ইউআরএল প্রদান করুন",
          en: "Please provide a valid image URL",
        }),
      );
      return;
    }
    setAdminCustomDefaultImage(inputUrl.trim());
    setPreviewUrl(inputUrl.trim());
    setIsSavedCustom(true);
    toast.success(
      t({
        bn: "নতুন ডিফল্ট প্রজেক্ট ছবি সফলভাবে সংরক্ষিত হয়েছে!",
        en: "New default project image saved successfully!",
      }),
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(
        t({
          bn: "শুধুমাত্র ছবি (JPG, PNG, WebP) আপলোড করা যাবে",
          en: "Only image files (JPG, PNG, WebP) are allowed",
        }),
      );
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        t({
          bn: "ছবির সাইজ সর্বোচ্চ ৫ মেগাবাইট হতে পারবে",
          en: "Image size must be at most 5MB",
        }),
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setPreviewUrl(dataUrl);
        setInputUrl(dataUrl);
        setAdminCustomDefaultImage(dataUrl);
        setIsSavedCustom(true);
        toast.success(
          t({
            bn: "ছবি সফলভাবে আপলোড ও ডিফল্ট হিসেবে সেট হয়েছে!",
            en: "Image uploaded and set as default successfully!",
          }),
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCategoryOverrides = () => {
    setAdminCategoryDefaultImages(categoryOverrides);
    toast.success(
      t({
        bn: "ক্যাটাগরি ভিত্তিক ডিফল্ট ছবি সংরক্ষিত হয়েছে!",
        en: "Category-wise default images saved!",
      }),
    );
  };

  const handleResetToSystem = async () => {
    const confirmed = await showAlert.confirm(
      t({
        bn: "ডিফল্ট ছবি রিসেট করবেন?",
        en: "Reset Default Images?",
      }),
      t({
        bn: "শুধুমাত্র যেসব প্রজেক্টে ডায়নামিক ছবি নেই সেগুলোতে ডিফল্ট ছবি রিসেট হবে। ডায়নামিক ছবিযুক্ত প্রজেক্ট অপরিবর্তিত থাকবে।",
        en: "Only projects without dynamic images will use the reset default image. Projects with custom dynamic images will remain unchanged.",
      }),
      t({ bn: "হ্যাঁ, রিসেট করুন", en: "Yes, Reset" }),
      "#d97706",
    );
    if (!confirmed) return;
    resetAdminDefaultImages();
    loadSettings();
    await showAlert.success(
      t({
        bn: "ডিফল্ট ছবি সেটিংস রিসেট করা হয়েছে",
        en: "Default project image settings reset to original",
      }),
    );
  };

  return (
    <div className="space-y-3">
      {/* Compact Admin Settings Section Selector */}
      {isAdminUser() && (
        <div className="rounded-xl border border-slate-200/90 bg-white p-3 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles className="h-3 w-3" />
              {t({ bn: "সেটিংস নেভিগেশন", en: "Settings Navigation" })}
            </span>
            <h2 className="mt-1 text-sm font-bold text-slate-900">
              {t({ bn: "আপডেট করার সেকশন নির্বাচন করুন", en: "Select Section to Configure" })}
            </h2>
            <p className="text-xs text-slate-500">
              {t({
                bn: "যে সেকশনটি পরিবর্তন বা আপডেট করতে চান সেটি ড্রপডাউন থেকে সিলেক্ট করুন।",
                en: "Choose a section from the dropdown to view and update its content.",
              })}
            </p>
          </div>
          <div className="w-full sm:w-80 shrink-0">
            <select
              value={activeSettingSection}
              onChange={(e) => setActiveSettingSection(e.target.value)}
              className="w-full rounded-xl border border-emerald-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="landing-hero">
                {t({ bn: "১. ল্যান্ডিং পেজ হিরো সেকশন (টেক্সট ও ডান ইমেজ)", en: "1. Landing Page Hero (Text & Right Images)" })}
              </option>
              <option value="projects-banner-slider">
                {t({ bn: "২. প্রজেক্ট পেজ ব্যানার স্লাইডার (সর্বোচ্চ ৫টি)", en: "2. Projects Page Banner Slider (Max 5)" })}
              </option>
              <option value="gallery">
                {t({ bn: "৩. গ্যালারি সেকশনের ছবি (সর্বোচ্চ ১২টি)", en: "3. Gallery Section Images (Max 12)" })}
              </option>
              <option value="intro-video">
                {t({ bn: "৪. পরিচিতি ভিডিও", en: "4. Intro Video" })}
              </option>
              <option value="trusted-developer">
                {t({ bn: "৫. ট্রাস্টেড ডেভেলপার ছবি", en: "5. Trusted Developer Image" })}
              </option>
              <option value="invest-intro">
                {t({ bn: "৬. বিনিয়োগ পরিচিতি ছবি", en: "6. Invest Intro Image" })}
              </option>
              <option value="inquiry">
                {t({ bn: "৭. অনুসন্ধান (Inquiry) ছবি", en: "7. Inquiry Image" })}
              </option>
              <option value="experience-stats">
                {t({ bn: "৮. অভিজ্ঞতা সেকশনের স্ট্যাটস", en: "8. Experience Section Stats" })}
              </option>
              <option value="testimonials">
                {t({ bn: "৯. টেস্টিমোনিয়াল সেকশন", en: "9. Testimonials Section" })}
              </option>
              <option value="partner-logos">
                {t({ bn: "১০. পার্টনার লোগো স্লাইডার", en: "10. Partner Logo Slider" })}
              </option>
              <option value="brand-contact">
                {t({ bn: "১১. মেইন লোগো, ফুটার ও Contact Us", en: "11. Main Logo, Footer & Contact" })}
              </option>
              <option value="landing-colors">
                {t({ bn: "১২. ল্যান্ডিং পেজ সেকশন ব্যাকগ্রাউন্ড কালার", en: "12. Landing Section Colors" })}
              </option>
              <option value="pricing-display">
                {t({ bn: "১৩. প্রাইসিং সেকশন কোথায় দেখাবে", en: "13. Pricing Display Settings" })}
              </option>
              <option value="projects-banner">
                {t({ bn: "১৪. প্রজেক্ট পেজের একক ব্যানার ছবি", en: "14. Projects Page Single Banner" })}
              </option>
              <option value="password">
                {t({ bn: "১৫. পাসওয়ার্ড পরিবর্তন", en: "15. Change Password" })}
              </option>
              <option value="default-images">
                {t({ bn: "১৬. প্রজেক্টের ডিফল্ট ছবি কনফিগারেশন", en: "16. Default Project Images" })}
              </option>
              <option value="per-project-images">
                {t({ bn: "১৭. প্রতিটি প্রজেক্টের আলাদা ছবি ম্যানেজমেন্ট", en: "17. Per-Project Image Management" })}
              </option>
            </select>
          </div>
        </div>
      )}

      {/* 1. Landing Page Hero Section (Left Text + Multiple Right-Side Images) */}
      {isAdminUser() && activeSettingSection === "landing-hero" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <Sparkles className="h-3 w-3" />
                {t({ bn: "ল্যান্ডিং পেজ হিরো সেকশন", en: "Landing Page Hero Section" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({
                  bn: "হিরো সেকশনের বাম পাশের টেক্সট ও ডান পাশের মাল্টিপল ইমেজ",
                  en: "Hero Left-Side Text & Right-Side Multiple Images",
                })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "ল্যান্ডিং পেজের হিরো সেকশনের বাম দিকের হেডিং পরিবর্তন করুন এবং ডান দিকে স্লাইডারের জন্য সর্বোচ্চ ৫টি ছবি দিন।",
                  en: "Customize the hero headline on the left and upload/set up to 5 slider images on the right.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingLandingHeroImages}
              onClick={() => void handleSaveLandingHeroImages([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t({ bn: "ডিফল্ট ইমেজে ফিরুন", en: "Reset Hero Images" })}
            </button>
          </div>

          {/* Right-side Multiple Images */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-slate-800">
              {t({ bn: "ডান পাশের হিরো ইমেজ (সর্বোচ্চ ৫টি)", en: "Right-Side Hero Images (Max 5)" })}
            </h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {landingHeroImages.map((imgUrl, idx) => (
                <div key={`${idx}-${imgUrl.slice(0, 24)}`} className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <img
                    src={imgUrl}
                    alt={`Landing hero ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = "/image/images6.jpg";
                    }}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[10px] font-bold text-white">
                    #{idx + 1}
                  </span>
                  <button
                    type="button"
                    disabled={savingLandingHeroImages}
                    onClick={() => {
                      const next = landingHeroImages.filter((_, i) => i !== idx);
                      void handleSaveLandingHeroImages(next);
                    }}
                    className="absolute right-2 top-2 rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-bold text-white shadow hover:bg-rose-700 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {landingHeroImages.length < 5 && (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    {t({ bn: `নতুন হিরো ইমেজ URL যোগ করুন (${landingHeroImages.length}/5)`, en: `Add Hero Image URL (${landingHeroImages.length}/5)` })}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={landingHeroImageInput}
                      onChange={(e) => setLandingHeroImageInput(e.target.value)}
                      placeholder="https://... or /image/images6.jpg"
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                    />
                    <button
                      type="button"
                      disabled={savingLandingHeroImages || !landingHeroImageInput.trim()}
                      onClick={() => void handleSaveLandingHeroImages([...landingHeroImages, landingHeroImageInput.trim()])}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {savingLandingHeroImages ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "যোগ করুন", en: "Add Image" })}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    {t({ bn: `অথবা হিরো ছবি আপলোড করুন (${landingHeroImages.length}/5)`, en: `Or Upload Hero Images (${landingHeroImages.length}/5)` })}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={savingLandingHeroImages}
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      e.target.value = "";
                      if (files.length === 0) return;
                      try {
                        const remaining = Math.max(0, 5 - landingHeroImages.length);
                        const chosen = files.slice(0, remaining);
                        const uploaded = await Promise.all(
                          chosen.map((f) => compressImageFileToDataUrl(f, 1600, 0.88)),
                        );
                        await handleSaveLandingHeroImages([...landingHeroImages, ...uploaded]);
                      } catch {
                        toast.error("Failed to process image(s)");
                      }
                    }}
                    className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3.5 file:py-2 file:text-xs file:font-bold file:text-emerald-700 hover:file:bg-emerald-100"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Left-side Hero Text */}
          <div className="border-t border-slate-100 pt-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-800">
                {t({ bn: "বাম পাশের হিরো টেক্সট (বাংলা ও English)", en: "Left-Side Hero Headline Text (Bangla & English)" })}
              </h3>
              <button
                type="button"
                onClick={() => setLandingHeroText({ ...DEFAULT_LANDING_HERO_TEXT })}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-3 w-3" />
                {t({ bn: "ডিফল্ট টেক্সট", en: "Reset Text" })}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">
                  {t({ bn: "প্রথম লাইন (বাংলা)", en: "Line 1 (Bangla)" })}
                </label>
                <input
                  type="text"
                  value={landingHeroText.titleLine1Bn}
                  onChange={(e) => setLandingHeroText((prev) => ({ ...prev, titleLine1Bn: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">
                  {t({ bn: "প্রথম লাইন (English)", en: "Line 1 (English)" })}
                </label>
                <input
                  type="text"
                  value={landingHeroText.titleLine1En}
                  onChange={(e) => setLandingHeroText((prev) => ({ ...prev, titleLine1En: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">
                  {t({ bn: "হাইলাইট অংশ (বাংলা - কমলা রঙ)", en: "Highlighted Text (Bangla)" })}
                </label>
                <input
                  type="text"
                  value={landingHeroText.highlightBn}
                  onChange={(e) => setLandingHeroText((prev) => ({ ...prev, highlightBn: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">
                  {t({ bn: "হাইলাইট অংশ (English - কমলা রঙ)", en: "Highlighted Text (English)" })}
                </label>
                <input
                  type="text"
                  value={landingHeroText.highlightEn}
                  onChange={(e) => setLandingHeroText((prev) => ({ ...prev, highlightEn: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">
                  {t({ bn: "শেষ লাইন (বাংলা)", en: "Bottom Line (Bangla)" })}
                </label>
                <input
                  type="text"
                  value={landingHeroText.titleLine2Bn}
                  onChange={(e) => setLandingHeroText((prev) => ({ ...prev, titleLine2Bn: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600">
                  {t({ bn: "শেষ লাইন (English)", en: "Bottom Line (English)" })}
                </label>
                <input
                  type="text"
                  value={landingHeroText.titleLine2En}
                  onChange={(e) => setLandingHeroText((prev) => ({ ...prev, titleLine2En: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingLandingHeroText}
                onClick={() => void handleSaveLandingHeroText()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {savingLandingHeroText ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "হিরো টেক্সট সেভ করুন", en: "Save Hero Text" })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Projects Page Banner Slider Settings (Max 5) */}
      {isAdminUser() && activeSettingSection === "projects-banner-slider" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <Sparkles className="h-3 w-3" />
                {t({ bn: "প্রজেক্ট পেজ ব্যানার স্লাইডার (সর্বোচ্চ ৫টি)", en: "Projects Page Banner Slider (Max 5)" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "প্রজেক্ট সেকশন ব্যানার স্লাইডার ইমেজ", en: "Project Section Banner Slider Images" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "/projects পেজের ব্যানার ব্যাকগ্রাউন্ডে সর্বোচ্চ ৫টি ছবি দিন।",
                  en: "Up to 5 banner slider background images for the /projects page.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingHeroImage}
              onClick={() => void handleSaveHeroSlider([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t({ bn: "ডিফল্ট ছবিতে ফিরুন", en: "Reset Slider" })}
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {heroSliderImages.map((imgUrl, idx) => (
              <div key={`${idx}-${imgUrl.slice(0, 24)}`} className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img
                  src={imgUrl}
                  alt={`Hero slide ${idx + 1}`}
                  onError={(e) => {
                    e.currentTarget.src = "/image/images1.jpg";
                  }}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[10px] font-bold text-white">
                  #{idx + 1}
                </span>
                <button
                  type="button"
                  disabled={savingHeroImage}
                  onClick={() => {
                    const next = heroSliderImages.filter((_, i) => i !== idx);
                    void handleSaveHeroSlider(next);
                  }}
                  className="absolute right-2 top-2 rounded-lg bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white opacity-90 hover:bg-rose-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {heroSliderImages.length < 5 ? (
            <div className="grid gap-3 sm:grid-cols-2 pt-1">
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: `নতুন স্লাইড URL যোগ করুন (${heroSliderImages.length}/5)`, en: `Add Slide Image URL (${heroSliderImages.length}/5)` })}
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={heroImageInput}
                    onChange={(e) => setHeroImageInput(e.target.value)}
                    placeholder="https://... or /image/images1.jpg"
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    disabled={savingHeroImage || !heroImageInput.trim()}
                    onClick={() => void handleSaveHeroSlider([...heroSliderImages, heroImageInput.trim()])}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {savingHeroImage ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "যোগ করুন", en: "Add Slide" })}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: `অথবা স্লাইড ছবি আপলোড করুন (${heroSliderImages.length}/5)`, en: `Or Upload Slide Image (${heroSliderImages.length}/5)` })}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={savingHeroImage}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const dataUrl = await compressImageFileToDataUrl(file);
                      await handleSaveHeroSlider([...heroSliderImages, dataUrl]);
                    } catch {
                      toast.error("Could not process image");
                    }
                  }}
                  className="mt-1 block w-full text-xs text-slate-500 file:mr-3 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                />
              </div>
            </div>
          ) : (
            <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {t({
                bn: "সর্বোচ্চ ৫টি হিরো স্লাইডার ইমেজ যুক্ত করা আছে। নতুন ছবি যোগ করতে একটি রিমুভ করুন।",
                en: "Maximum 5 hero slider images reached. Remove one to add another.",
              })}
            </p>
          )}
        </div>
      )}

      {/* Admin Landing Page Gallery Images Settings (Max 12) */}
      {isAdminUser() && activeSettingSection === "gallery" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <Sparkles className="h-3 w-3" />
                {t({ bn: "ল্যান্ডিং পেজ গ্যালারি (সর্বোচ্চ ১২টি)", en: "Landing Page Gallery (Max 12)" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "গ্যালারি সেকশনের ছবি", en: "Gallery Section Images" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "গ্যালারি সেকশনে দেখাবে; না থাকলে ডিফল্ট ছবি দেখাবে।",
                  en: "Shows in the landing Gallery section; defaults show if empty.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingGalleryImages}
              onClick={() => void handleSaveGalleryImages([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t({ bn: "ডিফল্ট ছবিতে ফিরুন", en: "Reset Gallery" })}
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {galleryImages.map((imgUrl, idx) => (
              <div key={`${idx}-${imgUrl.slice(0, 24)}`} className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img
                  src={imgUrl}
                  alt={`Gallery image ${idx + 1}`}
                  onError={(e) => {
                    e.currentTarget.src = "/image/images1.jpg";
                  }}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[10px] font-bold text-white">
                  #{idx + 1}
                </span>
                <button
                  type="button"
                  disabled={savingGalleryImages}
                  onClick={() => {
                    const next = galleryImages.filter((_, i) => i !== idx);
                    void handleSaveGalleryImages(next);
                  }}
                  className="absolute right-2 top-2 rounded-lg bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white opacity-90 hover:bg-rose-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {galleryImages.length < 12 ? (
            <div className="grid gap-3 sm:grid-cols-2 pt-1">
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: `নতুন গ্যালারি URL যোগ করুন (${galleryImages.length}/12)`, en: `Add Gallery Image URL (${galleryImages.length}/12)` })}
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={galleryImageInput}
                    onChange={(e) => setGalleryImageInput(e.target.value)}
                    placeholder="https://... or /image/images1.jpg"
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    disabled={savingGalleryImages || !galleryImageInput.trim()}
                    onClick={() => void handleSaveGalleryImages([...galleryImages, galleryImageInput.trim()])}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {savingGalleryImages ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "যোগ করুন", en: "Add Image" })}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: `অথবা গ্যালারি ছবি আপলোড করুন (${galleryImages.length}/12)`, en: `Or Upload Gallery Image (${galleryImages.length}/12)` })}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={savingGalleryImages}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const dataUrl = await compressImageFileToDataUrl(file);
                      await handleSaveGalleryImages([...galleryImages, dataUrl]);
                    } catch {
                      toast.error("Could not process image");
                    }
                  }}
                  className="mt-1 block w-full text-xs text-slate-500 file:mr-3 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                />
              </div>
            </div>
          ) : (
            <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {t({
                bn: "সর্বোচ্চ ১২টি গ্যালারি ইমেজ যুক্ত করা আছে। নতুন ছবি যোগ করতে একটি রিমুভ করুন।",
                en: "Maximum 12 gallery images reached. Remove one to add another.",
              })}
            </p>
          )}
        </div>
      )}

      {/* Admin Intro Video Settings (single URL) */}
      {isAdminUser() && activeSettingSection === "intro-video" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <LinkIcon className="h-3 w-3" />
                {t({ bn: "পরিচিতি ভিডিও (URL / ফাইল)", en: "Intro Video (URL / File)" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "পরিচিতি ভিডিও", en: "Intro Video" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "YouTube লিংক বা ভিডিও ফাইল (mp4/webm/mov) দিন; খালি রাখলে ‘শীঘ্রই যুক্ত হবে’ দেখাবে।",
                  en: "YouTube link or direct video URL (mp4/webm/mov); empty shows ‘coming soon’.",
                })}
              </p>
            </div>
            {introVideo ? (
              <button
                type="button"
                disabled={savingIntroVideo}
                onClick={() => void handleSaveIntroVideo("")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t({ bn: "ভিডিও সরান", en: "Remove Video" })}
              </button>
            ) : null}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block">
              {t({ bn: "ভিডিও URL", en: "Video URL" })}
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={introVideoInput}
                onChange={(e) => setIntroVideoInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
              />
              <button
                type="button"
                disabled={savingIntroVideo}
                onClick={() => void handleSaveIntroVideo()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {savingIntroVideo ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "সেভ করুন", en: "Save" })}
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5 text-emerald-600" />
                {uploadingField === "introVideo"
                  ? t({ bn: "আপলোড হচ্ছে...", en: "Uploading..." })
                  : t({ bn: "ফাইল চুজ করুন", en: "Choose file" })}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mov"
                  disabled={uploadingField !== null}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) await handleSiteMediaFile("introVideo", f, setIntroVideoInput, setIntroVideo);
                  }}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-slate-400">
                {t({ bn: "mp4 / webm / mov, সর্বোচ্চ ২০০MB — অথবা উপরে URL লিখুন", en: "mp4 / webm / mov, up to 200MB — or paste a URL above" })}
              </span>
            </div>
            {introVideo ? (
              <p className="mt-2 break-all text-xs text-slate-500">
                {t({ bn: "বর্তমান ভিডিও: ", en: "Current video: " })}
                {introVideo}
              </p>
            ) : null}
          </div>
        </div>
      )}

      {/* Admin Trusted Developer Image Settings (single URL) */}
      {isAdminUser() && activeSettingSection === "trusted-developer" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <LinkIcon className="h-3 w-3" />
                {t({ bn: "ট্রাস্টেড ডেভেলপার ছবি (URL / ফাইল)", en: "Trusted Developer Image (URL / File)" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "ট্রাস্টেড ডেভেলপার ছবি", en: "Trusted Developer Image" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "ট্রাস্টেড ডেভেলপার সেকশনের ছবি; খালি রাখলে ডিফল্ট ছবি দেখাবে।",
                  en: "Trusted developer section image; empty shows the default image.",
                })}
              </p>
            </div>
            {trustedDeveloperImage ? (
              <button
                type="button"
                disabled={savingTrustedDeveloperImage}
                onClick={() => void handleSaveTrustedDeveloperImage("")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t({ bn: "ছবি সরান", en: "Remove Image" })}
              </button>
            ) : null}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block">
              {t({ bn: "ছবির URL", en: "Image URL" })}
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={trustedDeveloperImageInput}
                onChange={(e) => setTrustedDeveloperImageInput(e.target.value)}
                placeholder="https://... or /image/images1.jpg"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
              />
              <button
                type="button"
                disabled={savingTrustedDeveloperImage}
                onClick={() => void handleSaveTrustedDeveloperImage()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {savingTrustedDeveloperImage ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "সেভ করুন", en: "Save" })}
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5 text-emerald-600" />
                {uploadingField === "trustedDeveloperImage"
                  ? t({ bn: "আপলোড হচ্ছে...", en: "Uploading..." })
                  : t({ bn: "ফাইল চুজ করুন", en: "Choose file" })}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingField !== null}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) await handleSiteMediaFile("trustedDeveloperImage", f, setTrustedDeveloperImageInput, setTrustedDeveloperImage);
                  }}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-slate-400">
                {t({ bn: "JPG / PNG / WebP, সর্বোচ্চ ১০MB — অথবা উপরে URL লিখুন", en: "JPG / PNG / WebP, up to 10MB — or paste a URL above" })}
              </span>
            </div>
            {trustedDeveloperImage ? (
              <div className="mt-3">
                <img
                  src={trustedDeveloperImage}
                  alt="Trusted developer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-16 w-auto rounded-lg border border-slate-200 object-cover"
                />
                <p className="mt-2 break-all text-xs text-slate-500">
                  {t({ bn: "বর্তমান ছবি: ", en: "Current image: " })}
                  {trustedDeveloperImage}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Admin Invest Intro Image Settings (single URL) */}
      {isAdminUser() && activeSettingSection === "invest-intro" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <LinkIcon className="h-3 w-3" />
                {t({ bn: "বিনিয়োগ পরিচিতি ছবি (URL / ফাইল)", en: "Invest Intro Image (URL / File)" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "বিনিয়োগ পরিচিতি ছবি", en: "Invest Intro Image" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "Invest Intro সেকশনের বাম পাশের ছবি; খালি রাখলে ডিফল্ট ছবি দেখাবে।",
                  en: "Left image of the Invest Intro section; empty shows the default image.",
                })}
              </p>
            </div>
            {investIntroImage ? (
              <button
                type="button"
                disabled={savingInvestIntroImage}
                onClick={() => void handleSaveInvestIntroImage("")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t({ bn: "ছবি সরান", en: "Remove Image" })}
              </button>
            ) : null}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block">
              {t({ bn: "ছবির URL", en: "Image URL" })}
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={investIntroImageInput}
                onChange={(e) => setInvestIntroImageInput(e.target.value)}
                placeholder="https://... or /image/image3.webp"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
              />
              <button
                type="button"
                disabled={savingInvestIntroImage}
                onClick={() => void handleSaveInvestIntroImage()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {savingInvestIntroImage ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "সেভ করুন", en: "Save" })}
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5 text-emerald-600" />
                {uploadingField === "investIntroImage"
                  ? t({ bn: "আপলোড হচ্ছে...", en: "Uploading..." })
                  : t({ bn: "ফাইল চুজ করুন", en: "Choose file" })}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingField !== null}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) await handleSiteMediaFile("investIntroImage", f, setInvestIntroImageInput, setInvestIntroImage);
                  }}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-slate-400">
                {t({ bn: "JPG / PNG / WebP, সর্বোচ্চ ১০MB — অথবা উপরে URL লিখুন", en: "JPG / PNG / WebP, up to 10MB — or paste a URL above" })}
              </span>
            </div>
            {investIntroImage ? (
              <div className="mt-3">
                <img
                  src={investIntroImage}
                  alt="Invest intro"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-16 w-auto rounded-lg border border-slate-200 object-cover"
                />
                <p className="mt-2 break-all text-xs text-slate-500">
                  {t({ bn: "বর্তমান ছবি: ", en: "Current image: " })}
                  {investIntroImage}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Admin Inquiry Image Settings (single URL) */}
      {isAdminUser() && activeSettingSection === "inquiry" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <LinkIcon className="h-3 w-3" />
                {t({ bn: "অনুরোধ ছবি (URL / ফাইল)", en: "Inquiry Image (URL / File)" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "অনুরোধ ছবি", en: "Inquiry Image" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "Inquiry সেকশনে বামে লেখার নিচের ছবি; খালি রাখলে ডিফল্ট ছবি দেখাবে।",
                  en: "Image under the text on the left of the Inquiry section; empty shows the default image.",
                })}
              </p>
            </div>
            {inquiryImage ? (
              <button
                type="button"
                disabled={savingInquiryImage}
                onClick={() => void handleSaveInquiryImage("")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t({ bn: "ছবি সরান", en: "Remove Image" })}
              </button>
            ) : null}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block">
              {t({ bn: "ছবির URL", en: "Image URL" })}
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={inquiryImageInput}
                onChange={(e) => setInquiryImageInput(e.target.value)}
                placeholder="https://... or /image/images1.jpg"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
              />
              <button
                type="button"
                disabled={savingInquiryImage}
                onClick={() => void handleSaveInquiryImage()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {savingInquiryImage ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "সেভ করুন", en: "Save" })}
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5 text-emerald-600" />
                {uploadingField === "inquiryImage"
                  ? t({ bn: "আপলোড হচ্ছে...", en: "Uploading..." })
                  : t({ bn: "ফাইল চুজ করুন", en: "Choose file" })}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingField !== null}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) await handleSiteMediaFile("inquiryImage", f, setInquiryImageInput, setInquiryImage);
                  }}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-slate-400">
                {t({ bn: "JPG / PNG / WebP, সর্বোচ্চ ১০MB — অথবা উপরে URL লিখুন", en: "JPG / PNG / WebP, up to 10MB — or paste a URL above" })}
              </span>
            </div>
            {inquiryImage ? (
              <div className="mt-3">
                <img
                  src={inquiryImage}
                  alt="Inquiry"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-16 w-auto rounded-lg border border-slate-200 object-cover"
                />
                <p className="mt-2 break-all text-xs text-slate-500">
                  {t({ bn: "বর্তমান ছবি: ", en: "Current image: " })}
                  {inquiryImage}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Admin Experience Stats Settings ("আমাদের অভিজ্ঞতা" — exactly 4 stats) */}
      {isAdminUser() && activeSettingSection === "experience-stats" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <Building2 className="h-3 w-3" />
                {t({ bn: "আমাদের অভিজ্ঞতা (স্ট্যাটস)", en: "Our Experience (Stats)" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "অভিজ্ঞতা সেকশনের স্ট্যাট", en: "Experience Section Stats" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "“আমাদের অভিজ্ঞতা” সেকশনের ৪টি স্ট্যাটের মান ও লেবেল বদলান।",
                  en: "Value and label of the 4 stats in the “Our Experience” section.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingExperienceStats}
              onClick={() => void handleSaveExperienceStats([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t({ bn: "ডিফল্ট স্ট্যাটে ফিরুন", en: "Reset Stats" })}
            </button>
          </div>

          <div className="space-y-3">
            {experienceStats.map((stat, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 sm:p-3">
                <p className="text-xs font-bold text-slate-700">
                  {t({ bn: `স্ট্যাট ${idx + 1}`, en: `Stat ${idx + 1}` })}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "মান (বাংলা)", en: "Value (Bangla)" })}
                    </label>
                    <input
                      type="text"
                      value={stat.valueBn}
                      onChange={(e) => {
                        const next = [...experienceStats];
                        next[idx] = { ...next[idx], valueBn: e.target.value };
                        setExperienceStats(next);
                      }}
                      placeholder={DEFAULT_EXPERIENCE_STATS[idx]?.valueBn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "মান (English)", en: "Value (English)" })}
                    </label>
                    <input
                      type="text"
                      value={stat.valueEn}
                      onChange={(e) => {
                        const next = [...experienceStats];
                        next[idx] = { ...next[idx], valueEn: e.target.value };
                        setExperienceStats(next);
                      }}
                      placeholder={DEFAULT_EXPERIENCE_STATS[idx]?.valueEn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "লেবেল (বাংলা)", en: "Label (Bangla)" })}
                    </label>
                    <input
                      type="text"
                      value={stat.labelBn}
                      onChange={(e) => {
                        const next = [...experienceStats];
                        next[idx] = { ...next[idx], labelBn: e.target.value };
                        setExperienceStats(next);
                      }}
                      placeholder={DEFAULT_EXPERIENCE_STATS[idx]?.labelBn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "লেবেল (English)", en: "Label (English)" })}
                    </label>
                    <input
                      type="text"
                      value={stat.labelEn}
                      onChange={(e) => {
                        const next = [...experienceStats];
                        next[idx] = { ...next[idx], labelEn: e.target.value };
                        setExperienceStats(next);
                      }}
                      placeholder={DEFAULT_EXPERIENCE_STATS[idx]?.labelEn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={savingExperienceStats}
            onClick={() => void handleSaveExperienceStats(experienceStats)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" />
            {savingExperienceStats ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "সেভ করুন", en: "Save" })}
          </button>
        </div>
      )}

      {/* Admin Testimonials Settings ("যাঁরা আমাদের সঙ্গে পথ চলছেন" — up to 6) */}
      {isAdminUser() && activeSettingSection === "testimonials" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-px text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <MessageSquareQuote className="h-3 w-3" />
                {t({ bn: "টেস্টিমোনিয়াল", en: "Testimonials" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "টেস্টিমোনিয়াল সেকশন (সর্বোচ্চ ৬টি)", en: "Testimonials Section (Up to 6)" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "“যাঁরা আমাদের সঙ্গে পথ চলছেন” সেকশনের কার্ড যোগ/বদল/মুছুন।",
                  en: "Add, edit or remove the cards in the testimonials section.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingTestimonials}
              onClick={() => void handleSaveTestimonials([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t({ bn: "ডিফল্ট টেস্টিমোনিয়ালে ফিরুন", en: "Reset Testimonials" })}
            </button>
          </div>

          <div className="space-y-3">
            {testimonials.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 sm:p-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-700">
                    {t({ bn: `টেস্টিমোনিয়াল ${idx + 1}`, en: `Testimonial ${idx + 1}` })}
                  </p>
                  <button
                    type="button"
                    disabled={savingTestimonials}
                    onClick={() => {
                      const next = testimonials.filter((_, i) => i !== idx);
                      setTestimonials(next);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    {t({ bn: "মুছুন", en: "Remove" })}
                  </button>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "মন্তব্য (বাংলা)", en: "Quote (Bangla)" })}
                    </label>
                    <textarea
                      rows={2}
                      value={item.quoteBn}
                      onChange={(e) => {
                        const next = [...testimonials];
                        next[idx] = { ...next[idx], quoteBn: e.target.value };
                        setTestimonials(next);
                      }}
                      placeholder={DEFAULT_TESTIMONIALS[idx]?.quoteBn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "মন্তব্য (English)", en: "Quote (English)" })}
                    </label>
                    <textarea
                      rows={2}
                      value={item.quoteEn}
                      onChange={(e) => {
                        const next = [...testimonials];
                        next[idx] = { ...next[idx], quoteEn: e.target.value };
                        setTestimonials(next);
                      }}
                      placeholder={DEFAULT_TESTIMONIALS[idx]?.quoteEn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "নাম (বাংলা)", en: "Name (Bangla)" })}
                    </label>
                    <input
                      type="text"
                      value={item.nameBn}
                      onChange={(e) => {
                        const next = [...testimonials];
                        next[idx] = { ...next[idx], nameBn: e.target.value };
                        setTestimonials(next);
                      }}
                      placeholder={DEFAULT_TESTIMONIALS[idx]?.nameBn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "নাম (English)", en: "Name (English)" })}
                    </label>
                    <input
                      type="text"
                      value={item.nameEn}
                      onChange={(e) => {
                        const next = [...testimonials];
                        next[idx] = { ...next[idx], nameEn: e.target.value };
                        setTestimonials(next);
                      }}
                      placeholder={DEFAULT_TESTIMONIALS[idx]?.nameEn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "পদবি (বাংলা)", en: "Role (Bangla)" })}
                    </label>
                    <input
                      type="text"
                      value={item.roleBn}
                      onChange={(e) => {
                        const next = [...testimonials];
                        next[idx] = { ...next[idx], roleBn: e.target.value };
                        setTestimonials(next);
                      }}
                      placeholder={DEFAULT_TESTIMONIALS[idx]?.roleBn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "পদবি (English)", en: "Role (English)" })}
                    </label>
                    <input
                      type="text"
                      value={item.roleEn}
                      onChange={(e) => {
                        const next = [...testimonials];
                        next[idx] = { ...next[idx], roleEn: e.target.value };
                        setTestimonials(next);
                      }}
                      placeholder={DEFAULT_TESTIMONIALS[idx]?.roleEn || ""}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "রেটিং (তারা)", en: "Rating (stars)" })}
                    </label>
                    <select
                      value={item.rating}
                      onChange={(e) => {
                        const next = [...testimonials];
                        next[idx] = { ...next[idx], rating: Number(e.target.value) || 5 };
                        setTestimonials(next);
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} ★
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "অবতার রং", en: "Avatar colour" })}
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={`h-8 w-8 shrink-0 rounded-full bg-gradient-to-br ${item.avatarGradient}`} />
                      <select
                        value={item.avatarGradient}
                        onChange={(e) => {
                          const next = [...testimonials];
                          next[idx] = { ...next[idx], avatarGradient: e.target.value };
                          setTestimonials(next);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                      >
                        <option value="from-emerald-400 to-teal-500">{t({ bn: "সবুজ / টিল", en: "Emerald / Teal" })}</option>
                        <option value="from-sky-400 to-indigo-500">{t({ bn: "আকাশি / নীল", en: "Sky / Indigo" })}</option>
                        <option value="from-amber-300 to-orange-500">{t({ bn: "অ্যাম্বার / কমলা", en: "Amber / Orange" })}</option>
                        <option value="from-rose-400 to-pink-500">{t({ bn: "গোলাপি", en: "Rose / Pink" })}</option>
                        <option value="from-violet-400 to-purple-500">{t({ bn: "বেগুনি", en: "Violet / Purple" })}</option>
                        <option value="from-lime-400 to-green-500">{t({ bn: "লাইম / সবুজ", en: "Lime / Green" })}</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={savingTestimonials || testimonials.length >= 6}
              onClick={() => {
                setTestimonials([
                  ...testimonials,
                  {
                    nameBn: "",
                    nameEn: "",
                    roleBn: "",
                    roleEn: "",
                    quoteBn: "",
                    quoteEn: "",
                    rating: 5,
                    avatarGradient: "from-emerald-400 to-teal-500",
                  },
                ]);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              {t({ bn: "নতুন টেস্টিমোনিয়াল যোগ করুন", en: "Add Testimonial" })}
            </button>
            <button
              type="button"
              disabled={savingTestimonials}
              onClick={() => void handleSaveTestimonials(testimonials)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {savingTestimonials ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "সেভ করুন", en: "Save" })}
            </button>
          </div>
        </div>
      )}

      {/* Admin Partner Network Logos Settings */}
      {isAdminUser() && activeSettingSection === "partner-logos" && (
        <div className="rounded-xl border border-indigo-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2 py-px text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                <Layers className="h-3 w-3" />
                {t({ bn: "অংশীদারী নেটওয়ার্ক লোগো", en: "Partner Network Logos" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "পার্টনার লোগো স্লাইডার (সর্বোচ্চ ৩০টি)", en: "Landing Page Partner Logo Marquee (Up to 30)" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "পার্টনার নেটওয়ার্ক সেকশনে লোগো ইনফিনিট স্লাইড হবে।",
                  en: "Logos slide infinitely in the Partner Network section.",
                })}
              </p>
            </div>
            {partnerLogos.length > 0 && (
              <button
                type="button"
                disabled={savingPartnerLogos}
                onClick={() => void handleSavePartnerLogos([])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t({ bn: "সব মুছুন", en: "Clear All" })}
              </button>
            )}
          </div>

          {partnerLogos.length > 0 ? (
            <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
              {partnerLogos.map((logoUrl, idx) => (
                <div
                  key={`${idx}-${logoUrl.slice(0, 24)}`}
                  className="group relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs"
                >
                  <img
                    src={logoUrl}
                    alt={`Partner logo ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                  <span className="absolute left-1.5 top-1.5 rounded bg-slate-900/70 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    #{idx + 1}
                  </span>
                  <button
                    type="button"
                    disabled={savingPartnerLogos}
                    onClick={() => {
                      const next = partnerLogos.filter((_, i) => i !== idx);
                      void handleSavePartnerLogos(next);
                    }}
                    className="absolute right-1.5 top-1.5 rounded-md bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white opacity-90 hover:bg-rose-700"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-xs text-slate-500">
              {t({
                bn: "এখনো কোনো পার্টনার লোগো যোগ করা হয়নি। নিচ থেকে লোগো URL দিন অথবা ছবি আপলোড করুন।",
                en: "No partner logos added yet. Add a logo URL or upload images below.",
              })}
            </div>
          )}

          {partnerLogos.length < 30 ? (
            <div className="grid gap-3 sm:grid-cols-2 pt-1">
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: `পার্টনার লোগো URL যোগ করুন (${partnerLogos.length}/30)`, en: `Add Partner Logo URL (${partnerLogos.length}/30)` })}
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={partnerLogoInput}
                    onChange={(e) => setPartnerLogoInput(e.target.value)}
                    placeholder="https://.../partner-logo.png"
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    disabled={savingPartnerLogos || !partnerLogoInput.trim()}
                    onClick={() => void handleSavePartnerLogos([...partnerLogos, partnerLogoInput.trim()])}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {savingPartnerLogos ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." }) : t({ bn: "যোগ করুন", en: "Add Logo" })}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: `অথবা লোগো ছবি আপলোড করুন (${partnerLogos.length}/30)`, en: `Or Upload Logo Images (${partnerLogos.length}/30)` })}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={savingPartnerLogos}
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length === 0) return;
                    try {
                      const remaining = Math.max(0, 30 - partnerLogos.length);
                      const selected = files.slice(0, remaining);
                      const uploaded = await Promise.all(selected.map((f) => compressImageFileToDataUrl(f)));
                      await handleSavePartnerLogos([...partnerLogos, ...uploaded]);
                    } catch {
                      toast.error("Could not process logo image");
                    } finally {
                      e.target.value = "";
                    }
                  }}
                  className="mt-1 block w-full text-xs text-slate-500 file:mr-3 file:rounded-xl file:border-0 file:bg-indigo-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
            </div>
          ) : (
            <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {t({
                bn: "সর্বোচ্চ ৩০টি পার্টনার লোগো যুক্ত করা আছে।",
                en: "Maximum 30 partner logos reached.",
              })}
            </p>
          )}
        </div>
      )}

      {/* Admin Site Logo, Footer & Contact Us Settings */}
      {isAdminUser() && activeSettingSection === "brand-contact" && (
        <div className="rounded-xl border border-sky-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2 py-px text-[10px] font-bold text-sky-700 ring-1 ring-sky-200">
                <Building2 className="h-3 w-3" />
                {t({ bn: "সাইট লোগো ও যোগাযোগের তথ্য", en: "Site Logo & Contact Info" })}
              </span>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({ bn: "মেইন লোগো, ফুটার ও Contact Us কনফিগারেশন", en: "Main Logo, Footer & Contact Us Configuration" })}
              </h2>
              <p className="text-xs text-slate-500">
                {t({
                  bn: "Navbar লোগো, ফুটার ও Contact Us পেজের তথ্য আপডেট হবে।",
                  en: "Updates the Navbar logo, Footer and Contact Us page.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingBranding}
              onClick={() => void handleSaveBrandingAndContact("")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t({ bn: "লোগো রিসেট", en: "Reset Logo" })}
            </button>
          </div>

          <div className="grid gap-3 lg:grid-cols-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-bold text-slate-700">{t({ bn: "বর্তমান মেইন লোগো", en: "Current Main Logo" })}</p>
              <div className="flex h-16 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2">
                <img
                  src={siteLogoPreview || "/image/logo.jpeg"}
                  alt="Site Logo"
                  onError={(e) => {
                    e.currentTarget.src = "/image/logo.jpeg";
                  }}
                  className="max-h-12 w-auto object-contain"
                />
              </div>
              <input
                type="text"
                value={siteLogoInput}
                onChange={(e) => setSiteLogoInput(e.target.value)}
                placeholder="Logo URL (e.g. /image/logo.jpeg)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
              />
              <input
                type="file"
                accept="image/*"
                disabled={savingBranding}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const dataUrl = await compressImageFileToDataUrl(file);
                    setSiteLogoPreview(dataUrl);
                    setSiteLogoInput("");
                    await handleSaveBrandingAndContact(dataUrl);
                  } catch {
                    toast.error("Could not process logo image");
                  }
                }}
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-xl file:border-0 file:bg-sky-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-sky-700 hover:file:bg-sky-100"
              />
            </div>

            <div className="lg:col-span-8 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: "কনটাক্ট নম্বর", en: "Contact Phone" })}
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="01897621295"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: "ইমেইল", en: "Contact Email" })}
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="malikana@gmail.com"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: "ঠিকানা (বাংলা)", en: "Address (Bangla)" })}
                </label>
                <input
                  type="text"
                  value={contactAddress}
                  onChange={(e) => setContactAddress(e.target.value)}
                  placeholder="গুলশান-২, ঢাকা ১২১২, বাংলাদেশ"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  {t({ bn: "ঠিকানা (English)", en: "Address (English)" })}
                </label>
                <input
                  type="text"
                  value={contactAddressEn}
                  onChange={(e) => setContactAddressEn(e.target.value)}
                  placeholder="Gulshan-2, Dhaka 1212, Bangladesh"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end pt-1">
                <button
                  type="button"
                  disabled={savingBranding}
                  onClick={() => void handleSaveBrandingAndContact()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savingBranding
                    ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." })
                    : t({ bn: "লোগো ও কন্টাক্ট তথ্য সেভ করুন", en: "Save Logo & Contact Info" })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAdminUser() && activeSettingSection === "landing-colors" && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <Palette className="h-3.5 w-3.5" />
                {t({ bn: "ল্যান্ডিং পেজ থিম", en: "Landing Page Theme" })}
              </div>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({
                  bn: "ল্যান্ডিং পেজের সেকশন ব্যাকগ্রাউন্ড কালার",
                  en: "Landing Page Section Background Colors",
                })}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {t({
                  bn: "প্রতিটি সেকশনের হালকা ব্যাকগ্রাউন্ড কালার বদলান।",
                  en: "Customize the light background color of each landing page section.",
                })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={savingLandingColors}
                onClick={() => {
                  const reset = { ...DEFAULT_LANDING_SECTION_COLORS };
                  setLandingColors(reset);
                  void handleSaveLandingColors(reset);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t({ bn: "ডিফল্ট রিসেট", en: "Reset Defaults" })}
              </button>
              <button
                type="button"
                disabled={savingLandingColors}
                onClick={() => void handleSaveLandingColors()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {savingLandingColors
                  ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." })
                  : t({ bn: "কালার সেভ করুন", en: "Save Colors" })}
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                { key: "statsStrip", bn: "পরিসংখ্যান (Stats Strip)", en: "Stats Strip" },
                { key: "businessCategories", bn: "বিজনেস ক্যাটাগরি", en: "Business Categories" },
                { key: "topOrganizations", bn: "টপ অর্গানাইজেশনস", en: "Top Organizations" },
                { key: "features", bn: "শেয়ার বিনিয়োগ ফিচারসমূহ", en: "Share Investing Features" },
                { key: "bestProperties", bn: "সেরা প্রপার্টিসমূহ", en: "Best Properties" },
                { key: "businessFeature", bn: "এজেন্সিগুলোর জন্য ব্যবসা", en: "For Agencies (Business)" },
              ] as Array<{ key: LandingSectionColorKey; bn: string; en: string }>
            ).map((sec) => {
              const value = landingColors[sec.key] || DEFAULT_LANDING_SECTION_COLORS[sec.key];
              const presets = ["#f8fafc", "#f0fdf4", "#f0f9ff", "#f7fee7", "#fffbeb", "#fdf2f8", "#f5f3ff", "#ffffff"];
              return (
                <div
                  key={sec.key}
                  className="rounded-xl border border-slate-200 p-2.5 transition"
                  style={{ backgroundColor: value }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">{t({ bn: sec.bn, en: sec.en })}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#f8fafc"}
                        onChange={(e) =>
                          setLandingColors((prev) => ({ ...prev, [sec.key]: e.target.value }))
                        }
                        className="h-7 w-8 cursor-pointer rounded-md border border-slate-300 bg-white p-0.5"
                      />
                      <input
                        type="text"
                        value={value}
                        onChange={(e) =>
                          setLandingColors((prev) => ({ ...prev, [sec.key]: e.target.value }))
                        }
                        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-mono text-slate-700 outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {presets.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        title={hex}
                        onClick={() => setLandingColors((prev) => ({ ...prev, [sec.key]: hex }))}
                        className={`h-5 w-5 rounded-full border transition hover:scale-110 ${
                          value.toLowerCase() === hex ? "border-emerald-600 ring-2 ring-emerald-400/50" : "border-slate-300"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isAdminUser() && activeSettingSection === "pricing-display" && (
        <div className="rounded-xl border border-indigo-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
                <Layers className="h-3.5 w-3.5" />
                {t({ bn: "প্রাইসিং দৃশ্যমানতা", en: "Pricing Visibility" })}
              </div>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({
                  bn: "প্রাইসিং সেকশন কোথায় দেখাবে তা নির্বাচন করুন",
                  en: "Control Where Pricing Section Appears",
                })}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {t({
                  bn: "প্রাইসিং সেকশন কোথায় দেখাবে তা ঠিক করুন।",
                  en: "Decide where the pricing section appears: landing, pricing, both, or nowhere.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingPricingDisplay}
              onClick={() => void handleSavePricingDisplayMode()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {savingPricingDisplay
                ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." })
                : t({ bn: "ডিসপ্লে সেটিংস সেভ করুন", en: "Save Display Setting" })}
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2 md:items-center">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t({ bn: "প্রদর্শন অবস্থান সিলেক্ট করুন", en: "Select Display Location" })}
              </label>
              <select
                value={pricingDisplayMode}
                onChange={(e) => setPricingDisplayMode(e.target.value as PricingDisplayMode)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="both">
                  {t({
                    bn: "ল্যান্ডিং পেজ ও প্রাইসিং পেজ (দুই জায়গায়ই দেখাবে)",
                    en: "Both Landing Page & Pricing Page",
                  })}
                </option>
                <option value="landing">
                  {t({
                    bn: "শুধুমাত্র ল্যান্ডিং পেজে দেখাবে",
                    en: "Landing Page Only",
                  })}
                </option>
                <option value="pricing">
                  {t({
                    bn: "শুধুমাত্র প্রাইসিং পেজে দেখাবে",
                    en: "Pricing Page Only",
                  })}
                </option>
                <option value="none">
                  {t({
                    bn: "কোনো জায়গায় দেখাবে না (বন্ধ থাকবে)",
                    en: "Nowhere (Hidden Everywhere)",
                  })}
                </option>
              </select>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                {t({ bn: "বর্তমানে সিলেক্ট করা অবস্থা", en: "Currently Selected Status" })}
              </p>
              <div className="flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    pricingDisplayMode === "both" || pricingDisplayMode === "landing"
                      ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300"
                      : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {pricingDisplayMode === "both" || pricingDisplayMode === "landing" ? "✓" : "✕"}{" "}
                  {t({ bn: "ল্যান্ডিং পেজ (/):", en: "Landing Page (/):" })}{" "}
                  {pricingDisplayMode === "both" || pricingDisplayMode === "landing"
                    ? t({ bn: "দেখাবে", en: "Visible" })
                    : t({ bn: "লুকানো", en: "Hidden" })}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    pricingDisplayMode === "both" || pricingDisplayMode === "pricing"
                      ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300"
                      : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {pricingDisplayMode === "both" || pricingDisplayMode === "pricing" ? "✓" : "✕"}{" "}
                  {t({ bn: "প্রাইসিং পেজ (/pricing):", en: "Pricing Page (/pricing):" })}{" "}
                  {pricingDisplayMode === "both" || pricingDisplayMode === "pricing"
                    ? t({ bn: "দেখাবে", en: "Visible" })
                    : t({ bn: "লুকানো", en: "Hidden" })}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {pricingDisplayMode === "both" &&
                  t({
                    bn: "হোম পেজ এবং প্রাইসিং পেজ—দুই জায়গাতেই প্যাকেজ কার্ডগুলো প্রদর্শিত হবে।",
                    en: "Pricing packages will be shown on both Home and Pricing pages.",
                  })}
                {pricingDisplayMode === "landing" &&
                  t({
                    bn: "প্যাকেজ কার্ডগুলো শুধুমাত্র হোম/ল্যান্ডিং পেজে দেখাবে, প্রাইসিং পেজে দেখাবে না।",
                    en: "Pricing packages will only be shown on the Landing page, hidden on /pricing.",
                  })}
                {pricingDisplayMode === "pricing" &&
                  t({
                    bn: "প্যাকেজ কার্ডগুলো শুধুমাত্র /pricing পেজে দেখাবে, ল্যান্ডিং পেজে দেখাবে না।",
                    en: "Pricing packages will only be shown on /pricing, hidden on the Landing page.",
                  })}
                {pricingDisplayMode === "none" &&
                  t({
                    bn: "ল্যান্ডিং পেজ এবং প্রাইসিং পেজ—কোনো জায়গাতেই প্রাইসিং সেকশন দেখাবে না।",
                    en: "Pricing section is hidden on both Landing and Pricing pages.",
                  })}
              </p>
            </div>
          </div>
        </div>
      )}

      {isAdminUser() && activeSettingSection === "projects-banner" && (
        <div className="rounded-xl border border-teal-200/80 bg-white p-3 sm:p-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
                <ImageIcon className="h-3.5 w-3.5" />
                {t({ bn: "প্রজেক্ট পেজ ব্যানার", en: "Projects Page Banner" })}
              </div>
              <h2 className="mt-1 text-sm font-bold text-slate-900">
                {t({
                  bn: "সব প্রজেক্ট পেজের ব্যানার ছবি পরিবর্তন করুন",
                  en: "Projects Page Banner Right-Side Image",
                })}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {t({
                  bn: "/projects পেজের ব্যানারের ডান পাশের ছবি বদলান।",
                  en: "Right-side banner image of the /projects page.",
                })}
              </p>
            </div>
            <button
              type="button"
              disabled={savingProjectsBanner}
              onClick={() => void handleSaveProjectsBanner("")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t({ bn: "ডিফল্ট রিসেট", en: "Reset Default" })}
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-[180px_1fr] items-center">
            <div className="relative h-28 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={projectsBannerPreview}
                alt="Projects Banner Preview"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith("/image/images1.jpg")) {
                    e.currentTarget.src = "/image/images1.jpg";
                  }
                }}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <input
                  type="url"
                  value={projectsBannerInput}
                  onChange={(e) => setProjectsBannerInput(e.target.value)}
                  placeholder="https://... or upload image"
                  className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-teal-500"
                />
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0">
                  <Upload className="h-3.5 w-3.5 text-teal-600" />
                  {t({ bn: "ছবি আপলোড", en: "Upload" })}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={savingProjectsBanner}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const compressed = await compressImageFileToDataUrl(file);
                        setProjectsBannerInput(compressed);
                        setProjectsBannerPreview(compressed);
                        await handleSaveProjectsBanner(compressed);
                      } catch {
                        toast.error("Failed to process image");
                      }
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  disabled={savingProjectsBanner}
                  onClick={() => void handleSaveProjectsBanner()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-50 shrink-0"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savingProjectsBanner
                    ? t({ bn: "সেভ হচ্ছে...", en: "Saving..." })
                    : t({ bn: "সেভ করুন", en: "Save" })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAdminUser() && activeSettingSection === "password" && <ChangePasswordCard />}

      {(!isAdminUser() || activeSettingSection === "default-images") && (
      <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 pb-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <ImageIcon className="h-3.5 w-3.5" />
            {t({ bn: "প্ল্যাটফর্ম সেটিংস", en: "Platform Settings" })}
          </div>
          <h1 className="mt-2 text-lg font-bold tracking-tight text-slate-900">
            {t({
              bn: "প্রজেক্টের ডিফল্ট ছবি কনফিগারেশন",
              en: "Default Project Image Configuration",
            })}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 max-w-2xl line-clamp-1">
            {t({
              bn: "ছবিহীন প্রজেক্টে স্বয়ংক্রিয়ভাবে যে ডিফল্ট ছবি দেখাবে তা এখানে বদলান।",
              en: "Fallback image shown automatically when a project has no image.",
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetToSystem}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t({ bn: "সিস্টেম ডিফল্টে রিসেট", en: "Reset to Default" })}
        </button>
      </div>

      {/* Main Grid: Live Preview & Settings Form */}
      <div className="grid gap-3 lg:grid-cols-12">
        {/* Left Col: Live Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t({ bn: "লাইভ কার্ড প্রিভিউ", en: "Live Card Preview" })}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isSavedCustom
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {isSavedCustom
                  ? t({ bn: "কাস্টম ছবি সক্রিয়", en: "Custom Image Active" })
                  : t({ bn: "সিস্টেম ডিফল্ট", en: "System Default" })}
              </span>
            </div>

            {/* Mock Project Card */}
            <div className="mt-2.5 overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-md">
              <div className="relative h-36 w-full bg-slate-100 overflow-hidden">
                <Image
                  src={previewUrl}
                  alt="Default Project Preview"
                  fill
                  sizes="400px"
                  className="object-cover transition-transform duration-300 hover:scale-105"
                  onError={() => setPreviewUrl(BASE_GLOBAL_DEFAULT_IMAGE)}
                />
                <div className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-emerald-700 shadow-sm backdrop-blur-xs">
                  Commercial Real Estate
                </div>
                <div className="absolute top-3 right-3 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  14.5% Return
                </div>
              </div>

              <div className="p-4">
                <h4 className="text-base font-bold text-slate-900">
                  {t({
                    bn: "নমুনা প্রজেক্ট (ছবি ছাড়া)",
                    en: "Sample Project (Without Image)",
                  })}
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  {t({
                    bn: "মতিঝিল বাণিজ্যিক এলাকা, ঢাকা",
                    en: "Motijheel Commercial Area, Dhaka",
                  })}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-semibold text-slate-700">
                    {t({ bn: "শেয়ার মূল্য: ৳১০,০০০", en: "Share: ৳10,000" })}
                  </span>
                  <span className="font-semibold text-emerald-600">
                    {t({ bn: "৫০০ শেয়ার বাকি", en: "500 shares left" })}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-slate-400 text-center">
              {t({
                bn: "সেলার পোর্টালের প্রজেক্ট ডিটেইলস, কার্ড ভিউ এবং পাবলিক প্রজেক্ট পেইজে এই ছবিটি দেখাবে।",
                en: "This image will be displayed on seller portal project details and public project cards.",
              })}
            </p>
          </div>
        </div>

        {/* Right Col: Options & Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {/* Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab("preset")}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                  activeTab === "preset"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t({ bn: "প্রিসেট সিলেক্ট করুন", en: "Select Preset" })}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("url")}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                  activeTab === "url"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LinkIcon className="h-3.5 w-3.5" />
                {t({ bn: "ইমেজ ইউআরএল", en: "Image URL" })}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("upload")}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                  activeTab === "upload"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                {t({ bn: "ছবি আপলোড", en: "Upload Image" })}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("categories")}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
                  activeTab === "categories"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                {t({ bn: "ক্যাটাগরি ভিত্তিক ছবি", en: "By Category" })}
              </button>
            </div>

            {/* TAB CONTENT: PRESETS */}
            {activeTab === "preset" && (
              <div className="mt-3 space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {t({
                      bn: "উচ্চমানের প্রিসেট ছবি থেকে নির্বাচন করুন",
                      en: "Select from High-Quality Presets",
                    })}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t({
                      bn: "যেকোনো ছবিতে ক্লিক করলেই তা প্ল্যাটফর্মের প্রধান ডিফল্ট ছবি হিসেবে সক্রিয় হয়ে যাবে।",
                      en: "Click any image to immediately set it as the primary default image.",
                    })}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {PRESET_DEFAULT_IMAGES.map((preset) => {
                    const isSelected = currentGlobal === preset.url;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleApplyPreset(preset.url)}
                        className={`group relative cursor-pointer overflow-hidden rounded-xl border-2 transition-all hover:shadow-md ${
                          isSelected
                            ? "border-emerald-500 ring-2 ring-emerald-500/20"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="relative h-20 w-full bg-slate-100">
                          <Image
                            src={preset.url}
                            alt={t(preset.title)}
                            fill
                            sizes="240px"
                            className="object-cover transition duration-300 group-hover:scale-105"
                          />
                          {isSelected && (
                            <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="p-2.5 bg-white">
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">
                            {t(preset.title)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: URL */}
            {activeTab === "url" && (
              <form onSubmit={handleSaveUrl} className="mt-3 space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {t({
                      bn: "কাস্টম ইমেজ লিংক (URL) প্রদান করুন",
                      en: "Provide Custom Image Link (URL)",
                    })}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t({
                      bn: "আপনার পছন্দের যেকোনো ক্লাউড বা ওয়েব ইমেজের ডাইরেক্ট লিংক পেস্ট করুন।",
                      en: "Paste any direct image URL from Unsplash, AWS S3, Cloudinary or your server.",
                    })}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t({ bn: "ইমেজ ইউআরএল", en: "Image URL" })}
                  </label>
                  <input
                    type="url"
                    value={inputUrl}
                    onChange={(e) => {
                      setInputUrl(e.target.value);
                      if (e.target.value.startsWith("http")) {
                        setPreviewUrl(e.target.value);
                      }
                    }}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 font-mono"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:scale-[1.02]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t({ bn: "ডিফল্ট ছবি হিসেবে সংরক্ষণ করুন", en: "Save as Default Image" })}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (inputUrl.trim()) setPreviewUrl(inputUrl.trim());
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t({ bn: "প্রিভিউ দেখুন", en: "Preview" })}
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: UPLOAD */}
            {activeTab === "upload" && (
              <div className="mt-3 space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {t({
                      bn: "কম্পিউটার বা ডিভাইস থেকে ছবি আপলোড করুন",
                      en: "Upload Image from Device",
                    })}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t({
                      bn: "যেকোনো JPG, PNG বা WebP ফরম্যাটের ছবি নির্বাচন করুন।",
                      en: "Select any image file in JPG, PNG or WebP format (max 5MB).",
                    })}
                  </p>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="group flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/20 cursor-pointer"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:scale-110">
                    <Upload className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-xs font-bold text-slate-800">
                    {t({
                      bn: "ছবি নির্বাচন করতে এখানে ক্লিক করুন",
                      en: "Click here to choose an image",
                    })}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    PNG, JPG, WebP up to 5MB
                  </p>
                </div>
              </div>
            )}

            {/* TAB CONTENT: CATEGORIES */}
            {activeTab === "categories" && (
              <div className="mt-3 space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {t({
                      bn: "ক্যাটাগরি ভিত্তিক ডিফল্ট ছবি কনফিগারেশন",
                      en: "Category-Wise Fallback Images",
                    })}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t({
                      bn: "প্রতিটি ক্যাটাগরির জন্য পৃথক ডিফল্ট ছবি নির্ধারণ করতে পারেন।",
                      en: "Assign dedicated default images for specific project categories.",
                    })}
                  </p>
                </div>

                <div className="space-y-3">
                  {Object.keys(CATEGORY_DEFAULT_IMAGES).map((catKey) => {
                    const currentVal =
                      categoryOverrides[catKey] ?? CATEGORY_DEFAULT_IMAGES[catKey] ?? "";
                    return (
                      <div
                        key={catKey}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-bold text-slate-800 capitalize">
                            {catKey}
                          </span>
                        </div>
                        <input
                          type="url"
                          value={currentVal}
                          onChange={(e) =>
                            setCategoryOverrides((prev) => ({
                              ...prev,
                              [catKey]: e.target.value,
                            }))
                          }
                          placeholder="https://images.unsplash.com/..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none font-mono focus:border-emerald-500"
                        />
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleSaveCategoryOverrides}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:scale-[1.02]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {t({ bn: "ক্যাটাগরি সেটিংস সংরক্ষণ করুন", en: "Save Category Settings" })}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      )}

      {(!isAdminUser() || activeSettingSection === "per-project-images") && (
      <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {t({
                bn: "প্রতিটি প্রজেক্টের আলাদা ছবি ম্যানেজমেন্ট",
                en: "Per-Project Image Management",
              })}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t({
                bn: "যেকোনো প্রজেক্টের জন্য আলাদা ছবি আপলোড/আপডেট করুন। নিচের বাটনে ক্লিক করলে শুধু ছবিবি��ীন প্রজেক্টে ডিফল্ট ছবি বসবে—আগের ছবি পরিবর্তন হবে না।",
                en: "Update individual project images below. Applying default image only fills projects without an image.",
              })}
            </p>
          </div>

          <button
            type="button"
            disabled={applyingDefaults}
            onClick={handleApplyDefaultToEmptyProjects}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-600 transition disabled:opacity-50 shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            {applyingDefaults
              ? t({ bn: "অ্যাপ্লাই হচ্ছে...", en: "Applying..." })
              : t({
                  bn: "ছবিবিহীন প্রজেক্টে ডিফল্ট ছবি সেট করুন",
                  en: "Apply Default to Empty Projects",
                })}
          </button>
        </div>

        {/* Search Input for Per-Project Images */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
            placeholder={t({
              bn: "প্রজেক্টের নাম, কোড, লোকেশন বা ক্যাটাগরি দিয়ে খুঁজুন...",
              en: "Search project by name, code, location or category...",
            })}
            className="h-8 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white"
          />
        </div>

        <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-100">
          {(() => {
            const q = projectSearch.trim().toLowerCase();
            const filtered = projectsList.filter((proj) => {
              if (!q) return true;
              return `${proj.name || ""} ${proj.code || ""} ${proj.location || ""} ${proj.category?.name || ""}`
                .toLowerCase()
                .includes(q);
            });
            if (filtered.length === 0) {
              return (
                <div className="p-4 text-center text-xs text-slate-400">
                  {t({ bn: "কোনো প্রজেক্ট পাওয়া যায়নি", en: "No projects found" })}
                </div>
              );
            }
            return filtered.map((proj) => {
              const uuid = String(proj.uuid || "");
              const hasCustomImage = Boolean(String(proj.thumbnailUrl || "").trim());
              const currentInput = projectThumbInputs[uuid] ?? String(proj.thumbnailUrl || "");
              const apiBase = (
                typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE_URL
                  ? process.env.NEXT_PUBLIC_API_BASE_URL
                  : "http://localhost:5002"
              ).replace(/\/+$/, "");
              const displaySrc = hasCustomImage
                ? String(proj.thumbnailUrl).startsWith("/")
                  ? `${apiBase}${proj.thumbnailUrl}`
                  : String(proj.thumbnailUrl)
                : getProjectDefaultImage(proj.category?.name);

              return (
                <div
                  key={uuid}
                  className="flex flex-col md:flex-row md:items-center gap-4 p-3.5 hover:bg-slate-50/70 transition"
                >
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={displaySrc}
                      alt={String(proj.name || "Project")}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = getProjectDefaultImage(proj.category?.name);
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {proj.name}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          hasCustomImage
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {hasCustomImage
                          ? t({ bn: "ডায়নামিক ছবি আছে", en: "Has Image" })
                          : t({ bn: "ছবি নেই (ডিফল্ট)", en: "No Image (Default)" })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {proj.category?.name || "General"} • {proj.location || "-"}
                    </p>
                  </div>
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 md:w-[420px]">
                    <input
                      type="url"
                      value={currentInput}
                      onChange={(e) =>
                        setProjectThumbInputs((prev) => ({
                          ...prev,
                          [uuid]: e.target.value,
                        }))
                      }
                      placeholder="https://... or upload"
                      className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                    <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0">
                      <Upload className="h-3 w-3 text-emerald-600" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const compressed = await compressImageFileToDataUrl(file);
                            setProjectThumbInputs((prev) => ({ ...prev, [uuid]: compressed }));
                            await handleSaveSingleProjectImage(uuid, compressed);
                          } catch {}
                        }}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={savingProjectUuid === uuid}
                      onClick={() => handleSaveSingleProjectImage(uuid, currentInput)}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50 shrink-0"
                    >
                      {savingProjectUuid === uuid ? "..." : "Save"}
                    </button>
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>
      )}
    </div>
  );
}

