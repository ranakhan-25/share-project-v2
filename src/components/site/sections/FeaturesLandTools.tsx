"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ImageIcon,
  Loader2,
  Map,
  MapPin,
  RotateCcw,
  Ruler,
  Search,
  X,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  BANGLADESH_DIVISIONS_DATA,
  getMouzasForLocation,
  getUpazilasForLocation,
} from "@/lib/locations-data";
import { getPublicMouzaMaps, type MouzaMapRecord } from "@/lib/share-project-api";
import { PredictiveSelect } from "@/components/ui/PredictiveSelect";

type LandUnit =
  | "decimal"
  | "katha"
  | "bigha"
  | "acre"
  | "hectare"
  | "sqft"
  | "sqm"
  | "kani40"
  | "gonda";

// 1 unit -> square feet (Bangladesh standard: 1 Decimal = 435.6 sq.ft, 1 Katha = 720 sq.ft)
const UNIT_TO_SQFT: Record<LandUnit, number> = {
  decimal: 435.6,
  katha: 720,
  bigha: 14400,
  acre: 43560,
  hectare: 107639.104,
  sqft: 1,
  sqm: 10.7639104,
  kani40: 40 * 435.6,
  gonda: 2 * 435.6,
};

const LAND_UNITS: Array<{ key: LandUnit; bn: string; en: string }> = [
  { key: "decimal", bn: "শতাংশ / শতক", en: "Decimal / Shotok" },
  { key: "katha", bn: "কাঠা", en: "Katha" },
  { key: "bigha", bn: "বিঘা", en: "Bigha" },
  { key: "acre", bn: "একর", en: "Acre" },
  { key: "hectare", bn: "হেক্টর", en: "Hectare" },
  { key: "sqft", bn: "বর্গফুট", en: "Sq. Ft." },
  { key: "sqm", bn: "বর্গমিটার", en: "Sq. Meter" },
  { key: "kani40", bn: "কানি (৪০ শতক)", en: "Kani (40 Dec)" },
  { key: "gonda", bn: "গন্ডা", en: "Gonda" },
];

const USEFUL_LAND_LINKS = [
  {
    title: { bn: "ডিজিটাল মৌজা ম্যাপ (DLRMS)", en: "Digital Mouza Map (DLRMS)" },
    desc: {
      bn: "ভূমি রেকর্ড ও জরিপ অধিদপ্তর থেকে অনলাইন মৌজা ম্যাপ ও খতিয়ান সেবা।",
      en: "Official online Mouza map and Khatian portal by DLRMS Bangladesh.",
    },
    url: "https://dlrms.land.gov.bd/",
    tag: "DLRMS",
  },
  {
    title: { bn: "ই-পর্চা ও খতিয়ান আবেদন", en: "e-Porcha & Khatian Portal" },
    desc: {
      bn: "সিএস, এসএ, আরএস ও বিএস খতিয়ান অনুসন্ধান ও সার্টিফাইড কপি আবেদন।",
      en: "Search CS, SA, RS, BS Khatian records and apply for certified copies.",
    },
    url: "https://eporcha.gov.bd/",
    tag: "e-Porcha",
  },
  {
    title: { bn: "ই-নামজারি (মিউটেশন)", en: "e-Mutation (Namjari)" },
    desc: {
      bn: "অনলাইনে জমির নামজারি আবেদন ও আবেদনের বর্তমান অবস্থা যাচাই।",
      en: "Apply for land mutation online and track application status.",
    },
    url: "https://mutation.land.gov.bd/",
    tag: "Mutation",
  },
  {
    title: { bn: "ভূমি উন্নয়ন কর (LD Tax)", en: "Land Development Tax" },
    desc: {
      bn: "অনলাইনে জমির খাজনা বা ভূমি উন্নয়ন কর পরিশোধ ও দাখিলা সংগ্রহ।",
      en: "Pay land development tax online and download digital Dakhila.",
    },
    url: "https://ldtax.gov.bd/",
    tag: "LD Tax",
  },
  {
    title: { bn: "বাংলাদেশ ভূমি মন্ত্রণালয়", en: "Ministry of Land Bangladesh" },
    desc: {
      bn: "ভূমি সংক্রান্ত আইন, নীতিমালা, প্রজ্ঞাপন ও নাগরিক সেবার অফিসিয়াল পোর্টাল।",
      en: "Official portal for land laws, circulars, and citizen services.",
    },
    url: "https://minland.gov.bd/",
    tag: "Gov Portal",
  },
  {
    title: { bn: "স্মার্ট ভূমি সেবা (Land.gov.bd)", en: "Smart Land Services (Land.gov.bd)" },
    desc: {
      bn: "সকল ডিজিটাল ভূমি সেবা ও ভূমি পরিমাপ নির্দেশিকা এক ঠিকানায়।",
      en: "Unified gateway for all digital land services in Bangladesh.",
    },
    url: "https://land.gov.bd/",
    tag: "Land Portal",
  },
];

const DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
];

export function FeaturesLandTools() {
  const { t, num } = useLang();

  // Land Calculator state
  const [calcTab, setCalcTab] = useState<"converter" | "dimension">("converter");
  const [amountInput, setAmountInput] = useState<string>("1");
  const [fromUnit, setFromUnit] = useState<LandUnit>("katha");
  const [lengthFt, setLengthFt] = useState<string>("60");
  const [widthFt, setWidthFt] = useState<string>("40");

  const totalSqFt = useMemo(() => {
    if (calcTab === "dimension") {
      const l = Math.max(0, Number(lengthFt) || 0);
      const w = Math.max(0, Number(widthFt) || 0);
      return l * w;
    }
    const val = Math.max(0, Number(amountInput) || 0);
    return val * UNIT_TO_SQFT[fromUnit];
  }, [calcTab, amountInput, fromUnit, lengthFt, widthFt]);

  // Mouza Maps state (allMouzaMaps keeps real DB options for cascading dropdowns)
  const [allMouzaMaps, setAllMouzaMaps] = useState<MouzaMapRecord[]>([]);
  const [mouzaLoading, setMouzaLoading] = useState(true);
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [upazilaFilter, setUpazilaFilter] = useState("all");
  const [mouzaFilter, setMouzaFilter] = useState("all");
  const [khatianFilter, setKhatianFilter] = useState("all");
  const [fileTypeFilter, setFileTypeFilter] = useState<"all" | "image" | "pdf">("all");
  const [searchFilter, setSearchFilter] = useState("");
  const [previewMap, setPreviewMap] = useState<MouzaMapRecord | null>(null);
  const [downloadingUuid, setDownloadingUuid] = useState<string | null>(null);

  const handleDownloadMouza = async (m: MouzaMapRecord) => {
    setDownloadingUuid(m.uuid);
    try {
      const res = await fetch(m.fileUrl);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const mime = blob.type || (m.fileType === "pdf" ? "application/pdf" : "image/png");
      const ext = mime.includes("pdf")
        ? "pdf"
        : mime.includes("jpeg") || mime.includes("jpg")
          ? "jpg"
          : mime.includes("webp")
            ? "webp"
            : "png";
      const safeName = (m.mouzaName || m.title || "mouza-map")
        .replace(/[\\/:*?"<>|]+/g, "_")
        .trim();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${safeName}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    } catch {
      window.open(m.fileUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingUuid(null);
    }
  };

  useEffect(() => {
    let active = true;
    setMouzaLoading(true);
    void getPublicMouzaMaps()
      .then((rows) => {
        if (active) setAllMouzaMaps(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (active) setAllMouzaMaps([]);
      })
      .finally(() => {
        if (active) setMouzaLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Cascading District options from BANGLADESH_DIVISIONS_DATA + real DB records
  const districtOptions = useMemo(() => {
    const selectedDivObj = BANGLADESH_DIVISIONS_DATA.find(
      (d) => d.name.toLowerCase() === divisionFilter.toLowerCase(),
    );
    const baseDistricts = selectedDivObj
      ? selectedDivObj.districts
      : BANGLADESH_DIVISIONS_DATA.flatMap((d) => d.districts);

    const map: Record<string, string> = {};
    for (const dist of baseDistricts) {
      map[dist.name] = `${dist.name} (${dist.bnName})`;
    }
    for (const m of allMouzaMaps) {
      if (
        divisionFilter !== "all" &&
        m.division.toLowerCase() !== divisionFilter.toLowerCase()
      ) {
        continue;
      }
      if (m.district && !map[m.district]) {
        map[m.district] = m.district;
      }
    }
    return Object.entries(map).map(([value, label]) => ({ value, label }));
  }, [divisionFilter, allMouzaMaps]);

  // Cascading Upazila options from BANGLADESH_UPAZILAS_BY_DISTRICT + real DB records
  const upazilaOptions = useMemo(() => {
    const set = new Set<string>(getUpazilasForLocation(divisionFilter, districtFilter));
    for (const m of allMouzaMaps) {
      if (divisionFilter !== "all" && m.division.toLowerCase() !== divisionFilter.toLowerCase()) continue;
      if (districtFilter !== "all" && m.district.toLowerCase() !== districtFilter.toLowerCase()) continue;
      if (m.upazila?.trim()) set.add(m.upazila.trim());
    }
    return Array.from(set).sort();
  }, [allMouzaMaps, divisionFilter, districtFilter]);

  // Cascading Mouza Name options (Bangladesh Mouza directory + real DB records)
  const mouzaNameOptions = useMemo(() => {
    const set = new Set<string>(
      getMouzasForLocation(divisionFilter, districtFilter, upazilaFilter),
    );
    for (const m of allMouzaMaps) {
      if (divisionFilter !== "all" && m.division.toLowerCase() !== divisionFilter.toLowerCase()) continue;
      if (districtFilter !== "all" && m.district.toLowerCase() !== districtFilter.toLowerCase()) continue;
      if (upazilaFilter !== "all" && m.upazila.toLowerCase() !== upazilaFilter.toLowerCase()) continue;
      if (m.mouzaName?.trim()) set.add(m.mouzaName.trim());
    }
    return Array.from(set).sort();
  }, [allMouzaMaps, divisionFilter, districtFilter, upazilaFilter]);

  // Cascading Khatian No. options (CS, SA, RS, BS, BRS + real DB records)
  const khatianOptions = useMemo(() => {
    const set = new Set<string>(["CS", "SA", "RS", "BS", "BRS"]);
    for (const m of allMouzaMaps) {
      if (divisionFilter !== "all" && m.division.toLowerCase() !== divisionFilter.toLowerCase()) continue;
      if (districtFilter !== "all" && m.district.toLowerCase() !== districtFilter.toLowerCase()) continue;
      if (upazilaFilter !== "all" && m.upazila.toLowerCase() !== upazilaFilter.toLowerCase()) continue;
      if (mouzaFilter !== "all" && m.mouzaName.toLowerCase() !== mouzaFilter.toLowerCase()) continue;
      if (m.khatianNo?.trim()) set.add(m.khatianNo.trim());
    }
    return Array.from(set);
  }, [allMouzaMaps, divisionFilter, districtFilter, upazilaFilter, mouzaFilter]);

  const mouzaMaps = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return allMouzaMaps.filter((m) => {
      if (divisionFilter !== "all" && m.division.toLowerCase() !== divisionFilter.toLowerCase()) return false;
      if (districtFilter !== "all" && m.district.toLowerCase() !== districtFilter.toLowerCase()) return false;
      if (upazilaFilter !== "all" && m.upazila.toLowerCase() !== upazilaFilter.toLowerCase()) return false;
      if (mouzaFilter !== "all") {
        const cleanFilter = mouzaFilter.replace(/^[০-৯0-9]+\s*-\s*/, "").trim().toLowerCase();
        const mName = m.mouzaName.toLowerCase();
        if (!mName.includes(cleanFilter) && !cleanFilter.includes(mName)) return false;
      }
      if (khatianFilter !== "all" && !m.khatianNo.toLowerCase().includes(khatianFilter.toLowerCase())) return false;
      if (fileTypeFilter !== "all" && m.fileType !== fileTypeFilter) return false;
      if (q) {
        const hay = `${m.title} ${m.division} ${m.district} ${m.upazila} ${m.mouzaName} ${m.jlNo} ${m.khatianNo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allMouzaMaps,
    divisionFilter,
    districtFilter,
    upazilaFilter,
    mouzaFilter,
    khatianFilter,
    fileTypeFilter,
    searchFilter,
  ]);

  const resetMouzaFilters = () => {
    setDivisionFilter("all");
    setDistrictFilter("all");
    setUpazilaFilter("all");
    setMouzaFilter("all");
    setKhatianFilter("all");
    setFileTypeFilter("all");
    setSearchFilter("");
  };

  const hasMouzaFilter =
    divisionFilter !== "all" ||
    districtFilter !== "all" ||
    upazilaFilter !== "all" ||
    mouzaFilter !== "all" ||
    khatianFilter !== "all" ||
    fileTypeFilter !== "all" ||
    Boolean(searchFilter.trim());

  const formatConverted = (val: number) => {
    if (!Number.isFinite(val) || val === 0) return "0";
    if (val >= 1000) return val.toLocaleString("en-US", { maximumFractionDigits: 2 });
    return Number(val.toFixed(4)).toString();
  };

  return (
    <div className="bg-slate-50/70">
      {/* ══════════════ SECTION 1: USEFUL LINKS & LAND AREA CALCULATOR ══════════════ */}
      <section id="useful-links" className="border-t border-slate-200/80 py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {t({
                  bn: "জমির মাপ ক্যালকুলেটর ও প্রয়োজনীয় লিংকসমূহ",
                  en: "Bangladesh Land Area Calculator & Useful Links",
                })}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {t({
                  bn: "শতাংশ, কাঠা, বিঘা, একর, কানি, গন্ডা ও বর্গফুট সহজে হিসাব করুন এবং সরকারি ভূমি সেবা পোর্টালে প্রবেশ করুন।",
                  en: "Convert Decimal, Katha, Bigha, Acre, Kani, Gonda & Sq.Ft instantly and access official land portals.",
                })}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Interactive Bangladesh Land Measurement Calculator */}
            <div className="flex flex-col lg:col-span-7 overflow-hidden rounded-3xl border border-emerald-200/80 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 text-white">
                <div className="flex items-center gap-2.5">
                  <Calculator className="h-5 w-5" />
                  <h3 className="text-base font-extrabold">
                    {t({ bn: "জমির মাপের ক্যালকুলেটর", en: "Land Measurement Calculator" })}
                  </h3>
                </div>
                <div className="flex rounded-xl bg-white/15 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setCalcTab("converter")}
                    className={`rounded-lg px-3 py-1.5 transition ${
                      calcTab === "converter" ? "bg-white text-emerald-800 shadow-xs" : "text-white/90 hover:text-white"
                    }`}
                  >
                    {t({ bn: "একক রূপান্তর", en: "Unit Converter" })}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcTab("dimension")}
                    className={`rounded-lg px-3 py-1.5 transition ${
                      calcTab === "dimension" ? "bg-white text-emerald-800 shadow-xs" : "text-white/90 hover:text-white"
                    }`}
                  >
                    {t({ bn: "দৈর্ঘ্য × প্রস্থ", en: "Length × Width" })}
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-5 p-6">
                {calcTab === "converter" ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-600">
                        {t({ bn: "পরিমাণ লিখুন", en: "Enter Value" })}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600">
                        {t({ bn: "একক নির্বাচন করুন", en: "Select Unit" })}
                      </label>
                      <select
                        value={fromUnit}
                        onChange={(e) => setFromUnit(e.target.value as LandUnit)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                      >
                        {LAND_UNITS.map((u) => (
                          <option key={u.key} value={u.key}>
                            {t({ bn: u.bn, en: u.en })}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-600">
                        <Ruler className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
                        {t({ bn: "দৈর্ঘ্য (ফুট)", en: "Length (Feet)" })}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={lengthFt}
                        onChange={(e) => setLengthFt(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600">
                        <Ruler className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
                        {t({ bn: "প্রস্থ (ফুট)", en: "Width (Feet)" })}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={widthFt}
                        onChange={(e) => setWidthFt(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                      />
                    </div>
                  </div>
                )}

                {/* Colorized Converted Results Grid */}
                <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3">
                  {LAND_UNITS.map((u, idx) => {
                    const converted = totalSqFt / UNIT_TO_SQFT[u.key];
                    const isSource = calcTab === "converter" && fromUnit === u.key;
                    const unitThemes = [
                      { box: "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white", label: "text-emerald-700" },
                      { box: "border-sky-200 bg-gradient-to-br from-sky-50 to-white", label: "text-sky-700" },
                      { box: "border-indigo-200 bg-gradient-to-br from-indigo-50 to-white", label: "text-indigo-700" },
                      { box: "border-violet-200 bg-gradient-to-br from-violet-50 to-white", label: "text-violet-700" },
                      { box: "border-amber-200 bg-gradient-to-br from-amber-50 to-white", label: "text-amber-700" },
                      { box: "border-teal-200 bg-gradient-to-br from-teal-50 to-white", label: "text-teal-700" },
                      { box: "border-rose-200 bg-gradient-to-br from-rose-50 to-white", label: "text-rose-700" },
                      { box: "border-cyan-200 bg-gradient-to-br from-cyan-50 to-white", label: "text-cyan-700" },
                      { box: "border-blue-200 bg-gradient-to-br from-blue-50 to-white", label: "text-blue-700" },
                    ];
                    const theme = unitThemes[idx % unitThemes.length];
                    return (
                      <div
                        key={u.key}
                        className={`flex flex-col justify-center rounded-2xl border p-4 transition ${theme.box} ${
                          isSource ? "ring-2 ring-emerald-500 shadow-xs" : ""
                        }`}
                      >
                        <p className={`text-xs font-bold ${theme.label}`}>{t({ bn: u.bn, en: u.en })}</p>
                        <p className="mt-1.5 truncate text-lg font-extrabold text-slate-900">
                          {formatConverted(converted)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Colorized Useful Land Links */}
            <div className="lg:col-span-5 space-y-3">
              <h3 className="text-base font-extrabold text-slate-900">
                {t({ bn: "প্রয়োজনীয় সরকারি ভূমি সেবার লিংক", en: "Useful Land & Govt. Portals" })}
              </h3>
              <div className="grid gap-3">
                {USEFUL_LAND_LINKS.map((item, idx) => {
                  const linkThemes = [
                    { card: "border-sky-200/90 bg-gradient-to-r from-sky-50/80 via-white to-white hover:border-sky-400", tag: "bg-sky-600 text-white" },
                    { card: "border-indigo-200/90 bg-gradient-to-r from-indigo-50/80 via-white to-white hover:border-indigo-400", tag: "bg-indigo-600 text-white" },
                    { card: "border-emerald-200/90 bg-gradient-to-r from-emerald-50/80 via-white to-white hover:border-emerald-400", tag: "bg-emerald-600 text-white" },
                    { card: "border-amber-200/90 bg-gradient-to-r from-amber-50/80 via-white to-white hover:border-amber-400", tag: "bg-amber-600 text-white" },
                    { card: "border-violet-200/90 bg-gradient-to-r from-violet-50/80 via-white to-white hover:border-violet-400", tag: "bg-violet-600 text-white" },
                    { card: "border-rose-200/90 bg-gradient-to-r from-rose-50/80 via-white to-white hover:border-rose-400", tag: "bg-rose-600 text-white" },
                  ];
                  const lt = linkThemes[idx % linkThemes.length];
                  return (
                    <a
                      key={item.url}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group flex items-start justify-between gap-3 rounded-2xl border p-4 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md ${lt.card}`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold shadow-2xs ${lt.tag}`}>
                            {item.tag}
                          </span>
                          <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700">
                            {t(item.title)}
                          </h4>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{t(item.desc)}</p>
                      </div>
                      <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-indigo-600" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ SECTION 2: BANGLADESH MOUZA MAP & KHATIAN EXPLORER ══════════════ */}
      <section id="mouza-maps" className="border-t border-slate-200/80 bg-white py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {t({
                  bn: "এলাকা ও খতিয়ান অনুযায়ী মৌজা ম্যাপ খুঁজুন",
                  en: "Search Mouza Maps & Khatian Records",
                })}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {t({
                  bn: "বিভাগ, জেলা, উপজেলা, খতিয়ান নং এবং ফাইল টাইপ (ইমেজ বা PDF) দিয়ে ফিল্টার করে মৌজা ম্যাপ দেখুন ও ডাউনলোড করুন।",
                  en: "Filter by division, district, upazila, Khatian no., and file type (Image or PDF) to view or download Mouza maps.",
                })}
              </p>
            </div>

            {hasMouzaFilter && (
              <button
                type="button"
                onClick={resetMouzaFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t({ bn: "ফিল্টার রিসেট", en: "Reset Filters" })}
              </button>
            )}
          </div>

          {/* Predictive Cascading Dropdown Filters (Division -> District -> Upazila -> Mouza -> Khatian + File Type) */}
          <div className="space-y-3 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/50 via-white to-emerald-50/50 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {/* Division Predictive Dropdown */}
              <PredictiveSelect
                value={divisionFilter}
                onChange={(val) => {
                  setDivisionFilter(val || "all");
                  setDistrictFilter("all");
                  setUpazilaFilter("all");
                  setMouzaFilter("all");
                  setKhatianFilter("all");
                }}
                options={BANGLADESH_DIVISIONS_DATA.map((d) => ({
                  value: d.name,
                  label: `${d.name} (${d.bnName})`,
                }))}
                allLabel={t({ bn: "সব বিভাগ", en: "All Divisions" })}
                placeholder={t({ bn: "বিভাগ লিখুন...", en: "Search Division..." })}
              />

              {/* District Predictive Dropdown */}
              <PredictiveSelect
                value={districtFilter}
                onChange={(val) => {
                  setDistrictFilter(val || "all");
                  setUpazilaFilter("all");
                  setMouzaFilter("all");
                  setKhatianFilter("all");
                }}
                options={districtOptions}
                allLabel={t({ bn: "সব জেলা", en: "All Districts" })}
                placeholder={t({ bn: "জেলা লিখুন...", en: "Search District..." })}
              />

              {/* Upazila Predictive Dropdown */}
              <PredictiveSelect
                value={upazilaFilter}
                onChange={(val) => {
                  setUpazilaFilter(val || "all");
                  setMouzaFilter("all");
                  setKhatianFilter("all");
                }}
                options={upazilaOptions}
                allLabel={t({ bn: "সব উপজেলা / থানা", en: "All Upazilas" })}
                placeholder={t({ bn: "উপজেলা লিখুন...", en: "Search Upazila..." })}
              />

              {/* Mouza Name Predictive Dropdown */}
              <PredictiveSelect
                value={mouzaFilter}
                onChange={(val) => {
                  setMouzaFilter(val || "all");
                  setKhatianFilter("all");
                }}
                options={mouzaNameOptions}
                allLabel={t({ bn: "সব মৌজা নাম", en: "All Mouza Names" })}
                placeholder={t({ bn: "মৌজা নাম লিখুন...", en: "Search Mouza..." })}
              />

              {/* Khatian Type Predictive Dropdown */}
              <PredictiveSelect
                value={khatianFilter}
                onChange={(val) => setKhatianFilter(val || "all")}
                options={khatianOptions}
                allLabel={t({ bn: "সব খতিয়ান টাইপ", en: "All Khatian Types" })}
                placeholder={t({ bn: "খতিয়ান টাইপ লিখুন...", en: "Search Khatian Type..." })}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600" />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder={t({ bn: "মৌজা নাম, জে.এল নং বা খতিয়ান নং দিয়ে খুঁজুন...", en: "Search Mouza, JL no, or Khatian..." })}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-medium outline-none focus:border-indigo-500"
                  />
                </div>

                <select
                  value={fileTypeFilter}
                  onChange={(e) => setFileTypeFilter(e.target.value as any)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
                >
                  <option value="all">{t({ bn: "সব ফাইল (Image + PDF)", en: "All Files (Image + PDF)" })}</option>
                  <option value="image">{t({ bn: "শুধু ইমেজ (Image)", en: "Images Only" })}</option>
                  <option value="pdf">{t({ bn: "শুধু পিডিএফ (PDF)", en: "PDF Only" })}</option>
                </select>
              </div>

              <span className="rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs">
                {num(mouzaMaps.length)} {t({ bn: "টি মৌজা ম্যাপ পাওয়া গেছে", en: "Mouza Maps Found" })}
              </span>
            </div>
          </div>

          {/* Results Grid */}
          {mouzaLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
            </div>
          ) : mouzaMaps.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-12 text-center">
              <Map className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-bold text-slate-700">
                {t({
                  bn: "এই ফিল্টারে কোনো মৌজা ম্যাপ পাওয়া যায়নি",
                  en: "No Mouza maps found matching your filters",
                })}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {t({
                  bn: "এডমিন ড্যাশবোর্ড থেকে মৌজা ম্যাপ (Image বা PDF) আপলোড করলে এখানে দেখা যাবে।",
                  en: "Mouza maps uploaded from the Admin Dashboard (Image or PDF) will appear here.",
                })}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {mouzaMaps.map((m) => (
                <div
                  key={m.uuid}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                      {m.fileType === "pdf" ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-rose-50 to-amber-50 text-rose-700">
                          <FileText className="h-12 w-12" />
                          <span className="mt-2 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                            PDF DOCUMENT
                          </span>
                        </div>
                      ) : (
                        <img
                          src={m.fileUrl}
                          alt={m.mouzaName}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      )}
                      <span
                        className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs ${
                          m.fileType === "pdf" ? "bg-rose-600" : "bg-indigo-600"
                        }`}
                      >
                        {m.fileType === "pdf" ? <FileText className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                        {m.fileType.toUpperCase()}
                      </span>
                    </div>

                    <div className="p-4">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {[m.upazila, m.district, m.division].filter(Boolean).join(", ")}
                        </span>
                      </p>
                      <h3 className="mt-1 text-sm font-extrabold text-slate-900 line-clamp-1">
                        {m.title || m.mouzaName}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                          {t({ bn: "মৌজা:", en: "Mouza:" })} {m.mouzaName}
                        </span>
                        {m.jlNo && (
                          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700">
                            JL: {m.jlNo}
                          </span>
                        )}
                        {m.khatianNo && (
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-800">
                            {t({ bn: "খতিয়ান:", en: "Khatian:" })} {m.khatianNo}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewMap(m)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t({ bn: "দেখুন", en: "Preview" })}
                    </button>
                    <button
                      type="button"
                      disabled={downloadingUuid === m.uuid}
                      onClick={() => void handleDownloadMouza(m)}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                      title={t({ bn: "ডাউনলোড", en: "Download" })}
                    >
                      {downloadingUuid === m.uuid ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Preview Modal for Image or PDF */}
      {previewMap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {previewMap.title || previewMap.mouzaName}
                </h3>
                <p className="text-xs text-slate-500">
                  {[previewMap.upazila, previewMap.district, previewMap.division].filter(Boolean).join(", ")}
                  {previewMap.jlNo ? ` • JL: ${previewMap.jlNo}` : ""}
                  {previewMap.khatianNo ? ` • Khatian: ${previewMap.khatianNo}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={downloadingUuid === previewMap.uuid}
                  onClick={() => void handleDownloadMouza(previewMap)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {downloadingUuid === previewMap.uuid ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  {t({ bn: "ডাউনলোড", en: "Download" })}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMap(null)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[78vh] overflow-auto bg-slate-100 p-4">
              {previewMap.fileType === "pdf" ? (
                <iframe
                  src={previewMap.fileUrl}
                  title={previewMap.mouzaName}
                  className="h-[70vh] w-full rounded-xl border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewMap.fileUrl}
                  alt={previewMap.mouzaName}
                  className="mx-auto max-h-[72vh] rounded-xl object-contain shadow-sm"
                />
              )}
              {previewMap.notes && (
                <p className="mt-3 rounded-xl bg-white p-3 text-xs text-slate-700">{previewMap.notes}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
