import api from "@/lib/api";

const ROOT = "/realbizpro/api/v1/share-project";
const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:5002")
  .replace(/\/+$/, "")
  .replace(/^http:\/\/localhost(?=:|$)/i, "http://127.0.0.1");

export function resolveBackendAssetUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("/realbizpro/")) return `${API_BASE}${url}`;
  return url;
}

export type ShareApiProject = {
  uuid: string;
  code?: string;
  name: string;
  description: string;
  location?: string;
  thumbnailUrl?: string;
  totalInvestmentAmount: number | string;
  totalShares: number;
  bookedShares?: number;
  soldShares?: number;
  availableShares?: number;
  pricePerShare: number | string;
  minimumInvestment: number | string;
  expectedAnnualReturn?: number | string;
  startDate?: string;
  endDate?: string;
  approxSizeSqFt?: number | string | null;
  perSqFtRate?: number | string | null;
  totalApproxCost?: number | string | null;
  landSize?: string | null;
  proposedFlats?: number | null;
  apartmentsPerFloor?: number | null;
  landFacing?: string | null;
  cornerPlot?: string | null;
  nearbyFacilities?: string | null;
  handoverDate?: string | null;
  status: string;
  rejectionReason?: string | null;
  categoryId: number;
  category?: { id: number; name: string };
  images?: { url: string }[];
  documents?: { title?: string; url: string }[];
  submissions?: { type?: string; createdAt?: string; submittedAt?: string }[];
  statusHistory?: { toStatus?: string; note?: string; createdAt?: string }[];
};

function unwrap<T>(payload: unknown): T {
  if (!payload || typeof payload !== "object") return payload as T;
  const root = payload as Record<string, unknown>;
  return ("data" in root ? root.data : root) as T;
}

// Fast In-Memory Client Cache & In-Flight Request Deduplication
const clientApiCache = new Map<string, { data: any; expiry: number }>();
const inflightRequests = new Map<string, Promise<any>>();

async function cachedGet<T>(path: string, ttlMs = 20000): Promise<T> {
  const now = Date.now();
  const cached = clientApiCache.get(path);
  if (cached && cached.expiry > now) {
    return cached.data as T;
  }
  const inflight = inflightRequests.get(path);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const promise = (async () => {
    try {
      const response = await api.get(path);
      const data = unwrap<T>(response.data);
      clientApiCache.set(path, { data, expiry: Date.now() + ttlMs });
      return data;
    } finally {
      inflightRequests.delete(path);
    }
  })();

  inflightRequests.set(path, promise);
  return promise;
}

export function clearClientProjectCache() {
  clientApiCache.clear();
}

const PUBLIC_PROJECTS_STORAGE_KEY = "sp_pub_projects_v1";

export function peekCachedPublicProjects(): ShareApiProject[] {
  const bulkPath = `${ROOT}/public/projects?page=1&limit=100`;
  const mem = clientApiCache.get(bulkPath);
  if (mem && Array.isArray(mem.data?.data)) {
    return mem.data.data as ShareApiProject[];
  }
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(PUBLIC_PROJECTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.data)) {
          return parsed.data as ShareApiProject[];
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return [];
}

export async function getPublicProjects(page = 1, limit = 100) {
  try {
    const bulkPath = `${ROOT}/public/projects?page=1&limit=100`;
    const bulkCached = clientApiCache.get(bulkPath);
    if (bulkCached && bulkCached.expiry > Date.now() && Array.isArray(bulkCached.data?.data)) {
      const allRows: ShareApiProject[] = bulkCached.data.data;
      const total = Number(bulkCached.data?.meta?.total ?? allRows.length);
      if (page === 1 && limit === 100) {
        return bulkCached.data as {
          data: ShareApiProject[];
          meta?: { total: number; page: number; limit: number; totalPages?: number };
        };
      }
      const start = (page - 1) * limit;
      if (start < allRows.length || allRows.length >= total) {
        return {
          data: allRows.slice(start, start + limit),
          meta: {
            total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(total / limit)),
          },
        };
      }
    }

    const res = await cachedGet<{ data: ShareApiProject[]; meta?: { total: number; page: number; limit: number; totalPages?: number } }>(
      `${ROOT}/public/projects?page=${page}&limit=${limit}`,
      30000,
    );
    if (page === 1 && limit === 100 && typeof window !== "undefined" && Array.isArray(res?.data)) {
      try {
        window.sessionStorage.setItem(PUBLIC_PROJECTS_STORAGE_KEY, JSON.stringify({ data: res.data, ts: Date.now() }));
      } catch {
        // ignore quota errors
      }
    }
    return res;
  } catch {
    return { data: [], meta: { total: 0, page, limit, totalPages: 1 } };
  }
}

export async function getPublicProject(uuid: string) {
  return cachedGet<ShareApiProject>(
    `${ROOT}/public/projects/${encodeURIComponent(uuid)}`,
    30000,
  );
}

export async function getOwnerProjects(status?: string, page = 1, limit = 100) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) query.set("status", status);
  const response = await api.get(`${ROOT}/owner/projects?${query.toString()}`);
  return unwrap<{ data: ShareApiProject[]; meta?: { total: number; page: number; limit: number } }>(response.data);
}

export async function getOwnerProject(uuid: string) {
  const response = await api.get(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}`);
  return unwrap<ShareApiProject>(response.data);
}

export type PublicPlatformStats = {
  activeShareholders: number;
  liveProjects: number;
  totalCollected: number;
  totalSharesSold: number;
};

export async function getPublicStats(): Promise<PublicPlatformStats> {
  try {
    return await cachedGet<PublicPlatformStats>(`${ROOT}/public/stats`, 30000);
  } catch {
    return {
      activeShareholders: 0,
      liveProjects: 0,
      totalCollected: 0,
      totalSharesSold: 0,
    };
  }
}

export async function getPublicCategories() {
  try {
    return await cachedGet<
      Array<{
        id: number;
        uuid: string;
        code: string;
        name: string;
        coverImageUrl?: string | null;
        defaultImageUrl?: string | null;
      }>
    >(`${ROOT}/public/categories`, 60000);
  } catch {
    return [];
  }
}

function createProjectFormData(dto: Record<string, unknown>, projectVideo: File) {
  const formData = new FormData();
  Object.entries(dto).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    formData.append(
      key,
      typeof value === "object" ? JSON.stringify(value) : String(value),
    );
  });
  formData.append("projectVideo", projectVideo);
  return formData;
}

export async function createPublicShareProject(dto: Record<string, unknown>, projectVideo?: File) {
  const body = projectVideo ? createProjectFormData(dto, projectVideo) : dto;
  const response = await api.post(`${ROOT}/public/projects`, body);
  return unwrap<ShareApiProject>(response.data);
}

export async function createOwnerProject(dto: Record<string, unknown>, projectVideo?: File) {
  clearClientProjectCache();
  const body = projectVideo ? createProjectFormData(dto, projectVideo) : dto;
  const response = await api.post(`${ROOT}/owner/projects`, body);
  return unwrap<ShareApiProject>(response.data);
}

export async function updateOwnerProject(uuid: string, dto: Record<string, unknown>) {
  clearClientProjectCache();
  const response = await api.put(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}`, dto);
  return unwrap<ShareApiProject>(response.data);
}

export async function submitOwnerProject(uuid: string) {
  clearClientProjectCache();
  const response = await api.post(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}/submit`);
  return unwrap<ShareApiProject>(response.data);
}

export async function resubmitOwnerProject(uuid: string) {
  clearClientProjectCache();
  const response = await api.post(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}/resubmit`);
  return unwrap<ShareApiProject>(response.data);
}

export async function getOwnerSubmissionHistory(uuid: string) {
  const response = await api.get(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}/submissions`);
  return unwrap<unknown[]>(response.data);
}

export async function requestPublishOwnerProject(uuid: string) {
  clearClientProjectCache();
  const response = await api.post(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}/publish-request`, {});
  return unwrap<Record<string, unknown>>(response.data);
}

export async function unpublishOwnerProject(uuid: string) {
  clearClientProjectCache();
  const response = await api.post(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}/unpublish`, {});
  return unwrap<Record<string, unknown>>(response.data);
}

export async function deleteOwnerProject(uuid: string) {
  clearClientProjectCache();
  const response = await api.delete(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}`);
  return unwrap<{ success?: boolean; message?: string }>(response.data);
}

export async function getOwnerProjectInvestors(uuid: string) {
  const response = await api.get(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}/investors`);
  return unwrap<Array<{
    id?: number | string;
    uuid?: string;
    code?: string;
    investorName?: string;
    investorEmail?: string;
    investorPhone?: string;
    quantity?: number;
    totalAmount?: number | string;
    status?: string;
    createdAt?: string;
    updatedAt?: string;
  }>>(response.data);
}

export async function getShareUserProfile() {
  const response = await api.get("/realbizpro/api/v1/share-user/profile");
  return unwrap<Record<string, unknown>>(response.data);
}

export async function updateShareUserProfile(dto: {
  name?: string;
  phone?: string;
  orgLogoUrl?: string;
  orgCoverUrl?: string;
  profile?: Record<string, unknown>;
}) {
  const response = await api.patch("/realbizpro/api/v1/share-user/profile", dto);
  return unwrap<Record<string, unknown>>(response.data);
}

export async function logoutShareUser() {
  await api.post("/realbizpro/api/v1/share-user/logout", {});
}

export type ShareDashboardMonthlyPoint = {
  year: number;
  monthIndex: number;
  shareValue: number;
  collected: number;
  monthlyCollected: number;
  monthlyTarget: number;
  projectCount: number;
  pendingCount: number;
  rejectedCount: number;
};

export type ShareUserDashboardData = {
  counts?: Record<string, number>;
  totalProjects?: number;
  totalShareValue?: number;
  totalCollected?: number;
  totalShares?: number;
  soldShares?: number;
  remainingShares?: number;
  growth?: {
    shareValueDeltaPct?: number;
    projectDeltaPct?: number;
    pendingDeltaPct?: number;
    rejectedDeltaPct?: number;
  };
  monthlySeries?: ShareDashboardMonthlyPoint[];
  allocation?: Array<{ name: string; value: number }>;
  topProjects?: Array<{ uuid?: string; name: string; soldShares: number; totalShares: number; soldPercent: number; value?: number }>;
  recentTransactions?: Array<{
    uuid: string;
    code?: string | null;
    shareholderName: string;
    projectUuid?: string;
    projectName: string;
    quantity?: number;
    amount: number;
    status: "paid" | "pending" | "overdue";
    rawStatus?: string;
    createdAt: string;
  }>;
  leaderboard?: Array<{ name: string; pts: number; totalAmount?: number; shares?: number; count?: number }>;
  recentProjects?: Array<Record<string, unknown>>;
};

export async function getShareProjectUserDashboard() {
  const response = await api.get(`${ROOT}/user/dashboard`);
  return unwrap<ShareUserDashboardData>(response.data);
}

export async function getShareProjectPortfolio() {
  const response = await api.get(`${ROOT}/user/portfolio`);
  return unwrap<Record<string, unknown[]>>(response.data);
}

export async function getPublicPortfolio(params?: { email?: string; phone?: string; code?: string }) {
  const query = new URLSearchParams();
  if (params?.email) query.set("email", params.email);
  if (params?.phone) query.set("phone", params.phone);
  if (params?.code) query.set("code", params.code);
  const qs = query.toString() ? `?${query.toString()}` : "";
  const response = await api.get(`${ROOT}/public/portfolio${qs}`);
  return unwrap<Record<string, unknown[]>>(response.data);
}

export async function getShareProjectNotifications() {
  const response = await api.get(`${ROOT}/user/notifications`);
  return unwrap<Array<Record<string, unknown>>>(response.data);
}

export async function prepareShareProjectInvestment(projectUuid: string, quantity: number) {
  const response = await api.post(`${ROOT}/user/investments/prepare`, { projectUuid, quantity });
  return unwrap<Record<string, unknown>>(response.data);
}

export async function requestPublicInvestment(dto: {
  projectUuid: string;
  name: string;
  email: string;
  password?: string;
  investorType?: string;
  organizationName?: string;
  organizationLocation?: string;
  organizationPhone?: string;
  representativePhone?: string;
  tradeLicenseNumber?: string;
  organizationRepresentativeName?: string;
  organizationDesignation?: string;
  phone: string;
  quantity: number;
}) {
  const response = await api.post(`${ROOT}/public/investments/request`, dto);
  return unwrap<Record<string, unknown>>(response.data);
}

export type ContactInquiryPayload = {
  name: string;
  phone: string;
  email: string;
  address?: string;
  message?: string;
};

export async function submitContactInquiry(dto: ContactInquiryPayload) {
  const response = await api.post(`${ROOT}/public/contact`, dto);
  // Backend saves the inquiry first, then tries email: the response may
  // carry emailSent:false when mail env is missing — the submission is
  // still saved, so callers treat a resolved response as receipt.
  return unwrap<{ success?: boolean; saved?: boolean; emailSent?: boolean; inquiryUuid?: string; message?: string }>(response.data);
}

export type LocationDistrict = {
  id: number;
  divisionId: number;
  divisionName: string;
  divisionBnName: string;
  name: string;
  bnName: string;
};

export type LocationDivision = {
  id: number;
  name: string;
  bnName: string;
  code: string;
  districts: LocationDistrict[];
};

export type LocationsResponse = {
  totalDivisions: number;
  totalDistricts: number;
  divisions: LocationDivision[];
  districts?: LocationDistrict[];
  locations?: Array<{
    id: number;
    district: string;
    districtBn: string;
    division: string;
    divisionBn: string;
    label: string;
    labelBn: string;
  }>;
};

export async function getPublicLocations(search?: string): Promise<LocationsResponse> {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  try {
    const response = await api.get(`/realbizpro/api/v1/locations${query}`);
    return unwrap<LocationsResponse>(response.data);
  } catch {
    const fallbackResponse = await api.get(`${ROOT}/public/locations${query}`);
    return unwrap<LocationsResponse>(fallbackResponse.data);
  }
}

export async function getPublicDistricts(division?: string, search?: string): Promise<LocationDistrict[]> {
  const params = new URLSearchParams();
  if (division) params.set("division", division);
  if (search) params.set("search", search);
  const q = params.toString() ? `?${params.toString()}` : "";
  try {
    const response = await api.get(`/realbizpro/api/v1/locations/districts${q}`);
    const data = unwrap<any>(response.data);
    return Array.isArray(data) ? data : data?.districts || [];
  } catch {
    const fallback = await api.get(`${ROOT}/public/locations${q}`);
    const data = unwrap<any>(fallback.data);
    return data?.districts || [];
  }
}

/* ==================== WISHLIST APIS ==================== */

export async function getWishlistUuids(): Promise<string[]> {
  try {
    const res = await api.get('/realbizpro/api/v1/share-user/wishlist');
    const data = res.data?.data || res.data;
    if (Array.isArray(data?.projectUuids)) return data.projectUuids;
    if (Array.isArray(data)) return data.map((item: any) => typeof item === 'string' ? item : item.project_uuid || item.uuid);
    return [];
  } catch {
    try {
      const local = localStorage.getItem('share-project:wishlist');
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  }
}

export async function toggleWishlistApi(uuid: string): Promise<{ wishlisted: boolean }> {
  try {
    const res = await api.post(`/realbizpro/api/v1/share-user/wishlist/toggle/${encodeURIComponent(uuid)}`);
    const data = res.data?.data || res.data;
    const wishlisted = Boolean(data?.wishlisted);
    // sync with localStorage
    try {
      const current = new Set<string>(JSON.parse(localStorage.getItem('share-project:wishlist') || '[]'));
      if (wishlisted) current.add(uuid); else current.delete(uuid);
      localStorage.setItem('share-project:wishlist', JSON.stringify(Array.from(current)));
    } catch {}
    return { wishlisted };
  } catch {
    // fallback to local toggle if API fails
    try {
      const current = new Set<string>(JSON.parse(localStorage.getItem('share-project:wishlist') || '[]'));
      const next = !current.has(uuid);
      if (next) current.add(uuid); else current.delete(uuid);
      localStorage.setItem('share-project:wishlist', JSON.stringify(Array.from(current)));
      return { wishlisted: next };
    } catch {
      return { wishlisted: false };
    }
  }
}

/* ==================== PROJECT COMPARE APIS ==================== */

export async function getCompareListApi(): Promise<any[]> {
  try {
    const res = await api.get('/realbizpro/api/v1/share-project/compare');
    const data = res.data?.data || res.data;
    if (Array.isArray(data)) {
      try {
        localStorage.setItem('share-project:compare-list', JSON.stringify(data));
      } catch {}
      return data;
    }
    return [];
  } catch {
    try {
      const local = localStorage.getItem('share-project:compare-list');
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  }
}

export async function toggleCompareApi(projectUuid: string): Promise<{ action: 'added' | 'removed'; list: any[] }> {
  try {
    const res = await api.post('/realbizpro/api/v1/share-project/compare/toggle', { projectUuid });
    const data = res.data?.data || res.data;
    const list = Array.isArray(data?.list) ? data.list : [];
    try {
      localStorage.setItem('share-project:compare-list', JSON.stringify(list));
    } catch {}
    return { action: data?.action || 'added', list };
  } catch (err: any) {
    if (err?.response?.data?.message) {
      throw new Error(err.response.data.message);
    }
    throw err;
  }
}

export async function removeCompareApi(projectUuid: string): Promise<any[]> {
  try {
    const res = await api.delete(`/realbizpro/api/v1/share-project/compare/${encodeURIComponent(projectUuid)}`);
    const data = res.data?.data || res.data;
    const list = Array.isArray(data?.list) ? data.list : [];
    try {
      localStorage.setItem('share-project:compare-list', JSON.stringify(list));
    } catch {}
    return list;
  } catch {
    return [];
  }
}

export async function clearCompareApi(): Promise<void> {
  try {
    await api.delete('/realbizpro/api/v1/share-project/compare');
    try {
      localStorage.removeItem('share-project:compare-list');
    } catch {}
  } catch {
    try {
      localStorage.removeItem('share-project:compare-list');
    } catch {}
  }
}

/* ==================== VIEW LOGS, FAVORITES & OWNER LEADS ==================== */

export interface ProjectViewGroup {
  key: string;
  projectUuid: string;
  projectName: string;
  projectCode: string;
  projectLocation: string;
  allowOwnerLeadView: boolean;
  viewerId: number | null;
  viewerName: string;
  viewerEmail: string;
  viewerPhone: string;
  visitorKey: string;
  viewCount: number;
  isFavorited: boolean;
  firstViewedAt: string;
  lastViewedAt: string;
  timestamps: { viewedAt: string; ipAddress: string | null }[];
}

export interface ProjectFavoriteRecord {
  uuid: string;
  projectUuid?: string;
  projectName?: string;
  projectCode?: string;
  projectLocation?: string;
  allowOwnerLeadView?: boolean;
  userId: number;
  userName: string;
  userEmail: string;
  userPhone: string;
  favoritedAt: string;
}

export async function recordPublicProjectView(
  projectUuid: string,
  payload: {
    viewerId?: number;
    visitorKey?: string;
    viewerName?: string;
    viewerEmail?: string;
    viewerPhone?: string;
  },
) {
  try {
    const res = await api.post(
      `${ROOT}/public/projects/${encodeURIComponent(projectUuid)}/view`,
      payload,
    );
    return unwrap<{ recorded: boolean; viewedAt: string }>(res.data);
  } catch {
    return { recorded: false, viewedAt: "" };
  }
}

export async function toggleProjectFavoriteApi(projectUuid: string): Promise<{ favorited: boolean }> {
  const res = await api.post(`${ROOT}/favorites/toggle`, { projectUuid });
  const data = unwrap<{ favorited: boolean }>(res.data);
  return { favorited: Boolean(data?.favorited) };
}

export async function getProjectFavoriteStatusApi(projectUuid: string): Promise<boolean> {
  try {
    const res = await api.get(`${ROOT}/favorites/status/${encodeURIComponent(projectUuid)}`);
    const data = unwrap<{ favorited: boolean }>(res.data);
    return Boolean(data?.favorited);
  } catch {
    return false;
  }
}

export async function getOwnerProjectInterestedLeads(projectUuid: string) {
  const res = await api.get(`${ROOT}/user/projects/${encodeURIComponent(projectUuid)}/interested-leads`);
  return unwrap<{
    permitted: boolean;
    views: ProjectViewGroup[];
    favorites: ProjectFavoriteRecord[];
  }>(res.data);
}

export interface BuyerLeadProjectInvestment {
  uuid: string;
  code: string;
  quantity: number;
  totalAmount: string;
  status: string;
  createdAt: string;
}

export interface BuyerLeadProjectDetail {
  projectUuid: string;
  projectName: string;
  projectCode: string;
  projectLocation: string;
  viewCount: number;
  isFavorited: boolean;
  favoritedAt: string | null;
  isCompared: boolean;
  comparedAt: string | null;
  lastViewedAt: string | null;
  timestamps: { viewedAt: string; ipAddress: string | null }[];
  investments: BuyerLeadProjectInvestment[];
}

export interface BuyerInterestedLead {
  buyerKey: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  totalViews: number;
  totalFavorites: number;
  totalCompares: number;
  totalInvestments: number;
  totalProjectsCount: number;
  lastActivityAt: string;
  projects: BuyerLeadProjectDetail[];
}

export async function getOwnerAllInterestedLeads() {
  const res = await api.get(`${ROOT}/user/interested-leads`);
  return unwrap<{
    hasSellerWideAccess?: boolean;
    permittedProjectCount: number;
    totalProjectCount: number;
    leads: BuyerInterestedLead[];
  }>(res.data);
}

export async function setShareUserLeadAccess(userUuid: string, allowLeadView: boolean) {
  const res = await api.patch(
    `/realbizpro/api/v1/share-user/${encodeURIComponent(userUuid)}/lead-access`,
    { allowLeadView }
  );
  return unwrap<{ uuid: string; allowLeadView: boolean }>(res.data);
}

export async function updateOwnerProjectThumbnailApi(projectUuid: string, thumbnailUrl: string) {
  const res = await api.patch(`${ROOT}/user/projects/${encodeURIComponent(projectUuid)}/thumbnail`, {
    thumbnailUrl,
  });
  clearClientProjectCache();
  return unwrap<{ uuid: string; thumbnailUrl: string }>(res.data);
}

export async function applyOwnerDefaultImageToEmptyApi(defaultImageUrl: string) {
  const res = await api.post(`${ROOT}/user/projects/apply-default-image`, {
    defaultImageUrl,
  });
  clearClientProjectCache();
  return unwrap<{ updatedCount: number }>(res.data);
}

export interface TopOrganizationSummary {
  ownerId: number;
  organizationName: string;
  businessType: string;
  websiteUrl: string;
  socialLink: string;
  officeAddress: string;
  logoUrl: string;
  coverUrl: string;
  publishedCount: number;
  followerCount: number;
}

export interface OrganizationChannelData extends TopOrganizationSummary {
  ownerUuid: string;
  bellCount?: number;
  isFollowing: boolean;
  bellEnabled: boolean;
  projects: ShareApiProject[];
}

export interface UserNotificationItem {
  id: number;
  uuid: string;
  title: string;
  message: string;
  link?: string;
  type?: string;
  isRead: boolean;
  createdAt: string;
}

export const SITE_SETTINGS_CHANGED_EVENT = "share-project:site-settings-changed";
export const HERO_IMAGE_CHANGED_EVENT = SITE_SETTINGS_CHANGED_EVENT;

export type LandingSectionColorKey =
  | "statsStrip"
  | "businessCategories"
  | "featuredProjects"
  | "topOrganizations"
  | "partnerNetwork"
  | "packages"
  | "features"
  | "architectureServices"
  | "bestProperties"
  | "businessFeature"
  | "returnsCalculator"
  | "testimonials";

export const DEFAULT_LANDING_SECTION_COLORS: Record<LandingSectionColorKey, string> = {
  statsStrip: "#f8fafc",
  businessCategories: "#f0fdf4",
  featuredProjects: "#f8fafc",
  topOrganizations: "#f0f9ff",
  partnerNetwork: "#fafaf9",
  packages: "#f0fdf4",
  features: "#f7fee7",
  architectureServices: "#f8fafc",
  bestProperties: "#fffbeb",
  businessFeature: "#f4f5f4",
  returnsCalculator: "#f0fdfa",
  testimonials: "#f8fafc",
};

export type PricingDisplayMode = "both" | "landing" | "pricing" | "none";

export type LandingHeroText = {
  titleLine1Bn: string;
  titleLine1En: string;
  highlightBn: string;
  highlightEn: string;
  titleLine2Bn: string;
  titleLine2En: string;
};

export const DEFAULT_LANDING_HERO_TEXT: LandingHeroText = {
  titleLine1Bn: "আপনার পছন্দ অনুযায়ী",
  titleLine1En: "Bangladesh's trusted",
  highlightBn: "সঠিক মালিকানা",
  highlightEn: "all in one place",
  titleLine2Bn: "খুজুন",
  titleLine2En: "for confident investing",
};

export type PublicSiteSettings = {
  heroImageUrl: string;
  heroSliderImages: string[];
  landingHeroImages: string[];
  landingHeroText: LandingHeroText;
  galleryImages: string[];
  introVideo: string;
  trustedDeveloperImage: string;
  investIntroImage: string;
  inquiryImage: string;
  experienceStats: ExperienceStat[];
  testimonials: Testimonial[];
  partnerLogos: string[];
  siteLogoUrl: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  contactAddressEn: string;
  landingSectionColors: Record<LandingSectionColorKey, string>;
  pricingDisplayMode: PricingDisplayMode;
  projectsBannerImageUrl: string;
  updatedAt?: string;
};

export const DEFAULT_GALLERY_IMAGES: string[] = [
  "/image/images1.jpg",
  "/image/images3.jpg",
  "/image/images4.jpg",
  "/image/images5.jpg",
  "/image/image1.webp",
  "/image/image2.webp",
  "/image/agro1.jpg",
  "/image/car1.jpg",
];

export type ExperienceStat = {
  valueBn: string;
  valueEn: string;
  labelBn: string;
  labelEn: string;
};

// Current "আমাদের অভিজ্ঞতা" (Our Experience) stats — the defaults shown on
// the landing page until the admin changes them in Admin Settings.
export const DEFAULT_EXPERIENCE_STATS: ExperienceStat[] = [
  {
    valueBn: "২০+ বছর",
    valueEn: "20+ Year",
    labelBn: "আর্কিটেকচার এক্সপেরিয়েন্স",
    labelEn: "ARCHITECTURE EXPERIENCE",
  },
  {
    valueBn: "২৫+ বছর",
    valueEn: "25+ Year",
    labelBn: "প্রজেক্ট ম্যানেজিং এক্সপেরিয়েন্স",
    labelEn: "PROJECT MANAGING EXPERIENCE",
  },
  {
    valueBn: "১৫+ বছর",
    valueEn: "15+ Year",
    labelBn: "কনস্ট্রাকশন এক্সপেরিয়েন্স",
    labelEn: "CONSTRUCTION EXPERIENCE",
  },
  {
    valueBn: "একসাথে",
    valueEn: "All in one place",
    labelBn: "সমন্বিত সেবা",
    labelEn: "INTEGRATED SERVICES",
  },
];

export type Testimonial = {
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  quoteBn: string;
  quoteEn: string;
  rating: number;
  avatarGradient: string;
};

// Current "যাঁরা আমাদের সঙ্গে পথ চলছেন" (Testimonials) — the defaults
// shown on the landing page until the admin changes them in Admin Settings.
export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    nameBn: "রাকিবুল ইসলাম",
    nameEn: "Rakibul Islam",
    roleBn: "ব্যবসায়ী, ঢাকা",
    roleEn: "Businessman, Dhaka",
    quoteBn: "প্রতিটি কিস্তির হিসাব ড্যাশবোর্ডে পরিষ্কার দেখতে পারি। এই স্বচ্ছতাই আমাকে সবচেয়ে বেশি আস্থা দিয়েছে।",
    quoteEn: "I can see every instalment clearly on the dashboard. That transparency gives me the most confidence.",
    rating: 5,
    avatarGradient: "from-emerald-400 to-teal-500",
  },
  {
    nameBn: "সাবরিনা আহমেদ",
    nameEn: "Sabrina Ahmed",
    roleBn: "ব্যাংকার, চট্টগ্রাম",
    roleEn: "Banker, Chattogram",
    quoteBn: "ছোট অংকে শুরু করে এখন আমার তিনটি প্রজেক্টে শেয়ার আছে। রিপোর্টগুলো সত্যিই পেশাদার।",
    quoteEn: "I started small and now hold shares in three projects. The reports are truly professional.",
    rating: 5,
    avatarGradient: "from-sky-400 to-indigo-500",
  },
  {
    nameBn: "তানভীর হোসেন",
    nameEn: "Tanvir Hossain",
    roleBn: "প্রবাসী বিনিয়োগকারী",
    roleEn: "Expat investor",
    quoteBn: "দেশের বাইরে থেকেও পুরো পোর্টফোলিও নিয়ন্ত্রণে রাখতে পারি — বাংলা ইন্টারফেসটা বড় সুবিধা।",
    quoteEn: "I manage my whole portfolio from abroad — the Bangla interface is a big plus.",
    rating: 5,
    avatarGradient: "from-amber-300 to-orange-500",
  },
];

const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  heroImageUrl: "/image/images1.jpg",
  heroSliderImages: ["/image/images1.jpg"],
  landingHeroImages: ["/image/images6.jpg"],
  landingHeroText: { ...DEFAULT_LANDING_HERO_TEXT },
  galleryImages: [...DEFAULT_GALLERY_IMAGES],
  introVideo: "",
  trustedDeveloperImage: "",
  investIntroImage: "",
  inquiryImage: "",
  experienceStats: [...DEFAULT_EXPERIENCE_STATS],
  testimonials: [...DEFAULT_TESTIMONIALS],
  partnerLogos: [],
  siteLogoUrl: "/image/logo.jpeg",
  contactPhone: "01897621295",
  contactEmail: "malikana@gmail.com",
  contactAddress: "গুলশান-২, ঢাকা ১২১২, বাংলাদেশ",
  contactAddressEn: "Gulshan-2, Dhaka 1212, Bangladesh",
  landingSectionColors: { ...DEFAULT_LANDING_SECTION_COLORS },
  pricingDisplayMode: "both",
  projectsBannerImageUrl: "/image/images1.jpg",
};

let siteSettingsCacheData: { data: PublicSiteSettings; expiry: number } | null = null;
let siteSettingsInFlight: Promise<PublicSiteSettings> | null = null;

export function clearSiteSettingsClientCache() {
  siteSettingsCacheData = null;
  siteSettingsInFlight = null;
}

export async function getPublicSiteSettings(force = false): Promise<PublicSiteSettings> {
  const now = Date.now();
  if (!force && siteSettingsCacheData && siteSettingsCacheData.expiry > now) {
    return siteSettingsCacheData.data;
  }
  if (!force && siteSettingsInFlight) {
    return siteSettingsInFlight;
  }
  siteSettingsInFlight = api
    .get(`${ROOT}/public/site-settings`, force ? { cache: false } : undefined)
    .then((res) => {
      const data = unwrap<Partial<PublicSiteSettings>>(res.data);
      const resolvedSlides = Array.isArray(data?.heroSliderImages)
        ? data.heroSliderImages.map((u) => resolveBackendAssetUrl(u)).filter(Boolean)
        : [];
      const resolvedLandingHeroImages = Array.isArray(data?.landingHeroImages)
        ? data.landingHeroImages.map((u) => resolveBackendAssetUrl(u)).filter(Boolean)
        : [];
      const rawHeroText = data?.landingHeroText;
      const mergedLandingHeroText: LandingHeroText = {
        titleLine1Bn: rawHeroText?.titleLine1Bn?.trim() || DEFAULT_LANDING_HERO_TEXT.titleLine1Bn,
        titleLine1En: rawHeroText?.titleLine1En?.trim() || DEFAULT_LANDING_HERO_TEXT.titleLine1En,
        highlightBn: rawHeroText?.highlightBn?.trim() || DEFAULT_LANDING_HERO_TEXT.highlightBn,
        highlightEn: rawHeroText?.highlightEn?.trim() || DEFAULT_LANDING_HERO_TEXT.highlightEn,
        titleLine2Bn: rawHeroText?.titleLine2Bn?.trim() || DEFAULT_LANDING_HERO_TEXT.titleLine2Bn,
        titleLine2En: rawHeroText?.titleLine2En?.trim() || DEFAULT_LANDING_HERO_TEXT.titleLine2En,
      };
      const resolvedPartners = Array.isArray(data?.partnerLogos)
        ? data.partnerLogos.map((u) => resolveBackendAssetUrl(u)).filter(Boolean)
        : [];
      const resolvedGallery = Array.isArray(data?.galleryImages)
        ? data.galleryImages.map((u) => resolveBackendAssetUrl(u)).filter(Boolean)
        : [];
      const rawExperienceStats = Array.isArray(data?.experienceStats) ? data.experienceStats : [];
      const sanitizedExperienceStats = rawExperienceStats.slice(0, 4).map((s: any) => ({
        valueBn: typeof s?.valueBn === "string" ? s.valueBn : "",
        valueEn: typeof s?.valueEn === "string" ? s.valueEn : "",
        labelBn: typeof s?.labelBn === "string" ? s.labelBn : "",
        labelEn: typeof s?.labelEn === "string" ? s.labelEn : "",
      }));
      // Per-field fallback: an empty admin field keeps its current default.
      const mergedExperienceStats = DEFAULT_EXPERIENCE_STATS.map((def, i) => ({
        valueBn: sanitizedExperienceStats[i]?.valueBn?.trim() ? sanitizedExperienceStats[i].valueBn : def.valueBn,
        valueEn: sanitizedExperienceStats[i]?.valueEn?.trim() ? sanitizedExperienceStats[i].valueEn : def.valueEn,
        labelBn: sanitizedExperienceStats[i]?.labelBn?.trim() ? sanitizedExperienceStats[i].labelBn : def.labelBn,
        labelEn: sanitizedExperienceStats[i]?.labelEn?.trim() ? sanitizedExperienceStats[i].labelEn : def.labelEn,
      }));
      const rawTestimonials = Array.isArray(data?.testimonials) ? data.testimonials : [];
      const sanitizedTestimonials = rawTestimonials.slice(0, 6).map((s: any) => ({
        nameBn: typeof s?.nameBn === "string" ? s.nameBn : "",
        nameEn: typeof s?.nameEn === "string" ? s.nameEn : "",
        roleBn: typeof s?.roleBn === "string" ? s.roleBn : "",
        roleEn: typeof s?.roleEn === "string" ? s.roleEn : "",
        quoteBn: typeof s?.quoteBn === "string" ? s.quoteBn : "",
        quoteEn: typeof s?.quoteEn === "string" ? s.quoteEn : "",
        rating: typeof s?.rating === "number" && Number.isFinite(s.rating) ? Math.min(5, Math.max(1, Math.round(s.rating))) : 5,
        avatarGradient: typeof s?.avatarGradient === "string" ? s.avatarGradient : "",
      }));
      // Array-level fallback: a non-empty admin list is used as-is (with
      // per-field fallback to the same-index default); otherwise the
      // current defaults are shown.
      const mergedTestimonials =
        sanitizedTestimonials.length > 0
          ? sanitizedTestimonials.map((s, i) => {
              const def = DEFAULT_TESTIMONIALS[i];
              return {
                nameBn: s.nameBn.trim() ? s.nameBn : def?.nameBn || "",
                nameEn: s.nameEn.trim() ? s.nameEn : def?.nameEn || "",
                roleBn: s.roleBn.trim() ? s.roleBn : def?.roleBn || "",
                roleEn: s.roleEn.trim() ? s.roleEn : def?.roleEn || "",
                quoteBn: s.quoteBn.trim() ? s.quoteBn : def?.quoteBn || "",
                quoteEn: s.quoteEn.trim() ? s.quoteEn : def?.quoteEn || "",
                rating: s.rating,
                avatarGradient: s.avatarGradient.trim() ? s.avatarGradient : def?.avatarGradient || "from-emerald-400 to-teal-500",
              };
            })
          : [...DEFAULT_TESTIMONIALS];
      const fallbackHero = resolveBackendAssetUrl(data?.heroImageUrl) || DEFAULT_SITE_SETTINGS.heroImageUrl;
      const mergedColors: Record<LandingSectionColorKey, string> = {
        ...DEFAULT_LANDING_SECTION_COLORS,
        ...(data?.landingSectionColors && typeof data.landingSectionColors === "object"
          ? Object.fromEntries(
              Object.entries(data.landingSectionColors).filter(
                ([k, v]) => k in DEFAULT_LANDING_SECTION_COLORS && typeof v === "string" && v.trim().length > 0,
              ),
            )
          : {}),
      };
      const merged: PublicSiteSettings = {
        heroImageUrl: resolvedSlides[0] || fallbackHero,
        heroSliderImages: resolvedSlides.length > 0 ? resolvedSlides : [fallbackHero],
        landingHeroImages:
          resolvedLandingHeroImages.length > 0
            ? resolvedLandingHeroImages
            : [...DEFAULT_SITE_SETTINGS.landingHeroImages],
        landingHeroText: mergedLandingHeroText,
        galleryImages: resolvedGallery.length > 0 ? resolvedGallery : [...DEFAULT_GALLERY_IMAGES],
        introVideo: typeof data?.introVideo === "string" ? data.introVideo : "",
        trustedDeveloperImage:
          resolveBackendAssetUrl(data?.trustedDeveloperImage) || "",
        investIntroImage:
          resolveBackendAssetUrl(data?.investIntroImage) || "",
        inquiryImage:
          resolveBackendAssetUrl(data?.inquiryImage) || "",
        experienceStats: mergedExperienceStats,
        testimonials: mergedTestimonials,
        partnerLogos: resolvedPartners,
        siteLogoUrl: resolveBackendAssetUrl(data?.siteLogoUrl) || DEFAULT_SITE_SETTINGS.siteLogoUrl,
        contactPhone: data?.contactPhone || DEFAULT_SITE_SETTINGS.contactPhone,
        contactEmail: data?.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
        contactAddress: data?.contactAddress || DEFAULT_SITE_SETTINGS.contactAddress,
        contactAddressEn: data?.contactAddressEn || DEFAULT_SITE_SETTINGS.contactAddressEn,
        landingSectionColors: mergedColors,
        pricingDisplayMode: (["both", "landing", "pricing", "none"].includes(String(data?.pricingDisplayMode || ""))
          ? data?.pricingDisplayMode
          : "both") as PricingDisplayMode,
        projectsBannerImageUrl:
          resolveBackendAssetUrl(data?.projectsBannerImageUrl) || DEFAULT_SITE_SETTINGS.projectsBannerImageUrl,
        updatedAt: data?.updatedAt,
      };
      siteSettingsCacheData = { data: merged, expiry: Date.now() + 30_000 };
      return merged;
    })
    .catch(() => DEFAULT_SITE_SETTINGS)
    .finally(() => {
      siteSettingsInFlight = null;
    });
  return siteSettingsInFlight;
}

export type SharePackageRecord = {
  id: number;
  uuid: string;
  name: string;
  durationDays: number;
  price: number;
  canFavorite: boolean;
  canCompare: boolean;
  canViewViewers: boolean;
  canViewComparers: boolean;
  extraFeatures?: Array<string | { bn: string; en: string }>;
  paymentMethod: "manual_bkash" | "gateway" | "free_trial" | string;
  bkashGuideImageUrl?: string;
  description?: string;
  isActive?: boolean;
};

export async function getPublicPackages(): Promise<SharePackageRecord[]> {
  try {
    const res = await api.get(`${ROOT}/public/packages`);
    const rows = unwrap<SharePackageRecord[]>(res.data);
    return Array.isArray(rows)
      ? rows.map((p) => ({
          ...p,
          bkashGuideImageUrl: resolveBackendAssetUrl(p.bkashGuideImageUrl),
        }))
      : [];
  } catch {
    return [];
  }
}

export async function purchasePublicPackage(
  packageUuid: string,
  payload: {
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    buyerAddress?: string;
    transactionNumber?: string;
    userId?: number;
  },
) {
  const res = await api.post(`${ROOT}/public/packages/${encodeURIComponent(packageUuid)}/purchase`, payload);
  return unwrap<{
    status: string;
    message?: string;
    paymentUrl?: string;
    subscription?: any;
    autoCreatedBuyer?: boolean;
  }>(res.data);
}

export async function getUserActivePackage() {
  try {
    const res = await api.get(`${ROOT}/user/active-package`);
    return unwrap<any>(res.data);
  } catch {
    return null;
  }
}

export async function getPublicTopOrganizations() {
  try {
    const rows = await cachedGet<TopOrganizationSummary[]>(`${ROOT}/public/organizations`, 30000);
    return Array.isArray(rows)
      ? rows.map((org) => ({
          ...org,
          logoUrl: resolveBackendAssetUrl(org.logoUrl),
          coverUrl: resolveBackendAssetUrl(org.coverUrl),
        }))
      : [];
  } catch {
    return [];
  }
}

export async function getPublicOrganizationChannel(ownerId: number | string, viewerUserId?: number) {
  const qs = viewerUserId ? `?viewerUserId=${viewerUserId}` : "";
  const res = await api.get(`${ROOT}/public/organizations/${encodeURIComponent(String(ownerId))}${qs}`);
  const data = unwrap<OrganizationChannelData>(res.data);
  return {
    ...data,
    logoUrl: resolveBackendAssetUrl(data.logoUrl),
    coverUrl: resolveBackendAssetUrl(data.coverUrl),
    projects: Array.isArray(data.projects)
      ? data.projects.map((p) => ({
          ...p,
          thumbnailUrl: resolveBackendAssetUrl(p.thumbnailUrl),
        }))
      : [],
  };
}

export interface OrganizationFollowerItem {
  id: number;
  uuid: string;
  name: string;
  email: string;
  phone?: string;
  userType?: string;
  avatarUrl?: string;
  bellEnabled: boolean;
  followedAt?: string | null;
}

export async function getOwnerOrganizationFollowers() {
  const res = await api.get(`${ROOT}/user/organizations/followers`);
  return unwrap<{
    followerCount: number;
    bellCount: number;
    followers: OrganizationFollowerItem[];
  }>(res.data);
}

export async function getOwnerFollowers() {
  const res = await api.get(`${ROOT}/owner/followers`);
  const data = unwrap<{
    followerCount: number;
    bellCount: number;
    followers: OrganizationFollowerItem[];
  }>(res.data);
  return {
    followerCount: Number(data?.followerCount || 0),
    bellCount: Number(data?.bellCount || 0),
    followers: Array.isArray(data?.followers)
      ? data.followers.map((f) => ({
          ...f,
          avatarUrl: resolveBackendAssetUrl(f.avatarUrl) || "/image/logo.jpeg",
        }))
      : [],
  };
}

export async function toggleOrganizationFollow(ownerId: number | string) {
  const res = await api.post(`${ROOT}/user/organizations/${encodeURIComponent(String(ownerId))}/follow`, {});
  return unwrap<{ isFollowing: boolean; bellEnabled: boolean; followerCount: number; bellCount?: number }>(res.data);
}

export async function toggleOrganizationBell(ownerId: number | string, bellEnabled: boolean) {
  const res = await api.patch(`${ROOT}/user/organizations/${encodeURIComponent(String(ownerId))}/bell`, {
    bellEnabled,
  });
  return unwrap<{ isFollowing: boolean; bellEnabled: boolean; followerCount?: number; bellCount?: number }>(res.data);
}

export async function getUserNotifications() {
  const res = await api.get(`${ROOT}/user/notifications`);
  return unwrap<{ unreadCount: number; notifications: UserNotificationItem[] }>(res.data);
}

export async function markUserNotificationRead(id: number) {
  const res = await api.patch(`${ROOT}/user/notifications/${id}/read`, {});
  return unwrap<{ success: boolean }>(res.data);
}

export async function markAllUserNotificationsRead() {
  const res = await api.patch(`${ROOT}/user/notifications/read-all`, {});
  return unwrap<{ success: boolean }>(res.data);
}

export async function checkInvestorAccount(email?: string, phone?: string) {
  const res = await api.post(`${ROOT}/public/check-investor-account`, { email, phone });
  return unwrap<{ exists: boolean; role?: string | null }>(res.data);
}

export async function getOwnerProjectByUuid(uuid: string) {
  const res = await api.get(`${ROOT}/owner/projects/${encodeURIComponent(uuid)}`);
  return unwrap<ShareApiProject & Record<string, any>>(res.data);
}

export interface MouzaMapRecord {
  id: number;
  uuid: string;
  title: string;
  division: string;
  district: string;
  upazila: string;
  mouzaName: string;
  jlNo: string;
  khatianNo: string;
  fileType: "image" | "pdf";
  fileUrl: string;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function getPublicMouzaMaps(filters?: {
  division?: string;
  district?: string;
  upazila?: string;
  khatianNo?: string;
  fileType?: string;
  q?: string;
}) {
  const qs = new URLSearchParams();
  if (filters?.division && filters.division !== "all") qs.set("division", filters.division);
  if (filters?.district?.trim()) qs.set("district", filters.district.trim());
  if (filters?.upazila?.trim()) qs.set("upazila", filters.upazila.trim());
  if (filters?.khatianNo?.trim()) qs.set("khatianNo", filters.khatianNo.trim());
  if (filters?.fileType && filters.fileType !== "all") qs.set("fileType", filters.fileType);
  if (filters?.q?.trim()) qs.set("q", filters.q.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await api.get(`${ROOT}/public/mouza-maps${suffix}`);
  const rows = unwrap<MouzaMapRecord[]>(res.data);
  return (Array.isArray(rows) ? rows : []).map((r) => ({
    ...r,
    fileUrl: resolveBackendAssetUrl(r.fileUrl),
  }));
}



