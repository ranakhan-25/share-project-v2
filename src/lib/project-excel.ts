/**
 * Pure-browser .xlsx (OOXML) generator & parser + category-aware validator
 * for ProjectSubmissionForm. Works with Microsoft Excel, LibreOffice,
 * Google Sheets, and CSV without external npm dependencies.
 */

export interface ProjectExcelColumn {
  key: string;
  header: string;
  sample: string | number;
  requiredBase?: boolean;
  requiredRealEstate?: boolean;
  noteBn: string;
  noteEn: string;
}

export const PROJECT_EXCEL_COLUMNS: ProjectExcelColumn[] = [
  { key: "name", header: "Project Name*", sample: "ধানমন্ডি কমার্শিয়াল স্কয়ার", requiredBase: true, noteBn: "প্রজেক্টের নাম (আবশ্যক)", noteEn: "Project Name (Required)" },
  { key: "category", header: "Category*", sample: "Commercial Real Estate", requiredBase: true, noteBn: "ক্যাটাগরির নাম (আবশ্যক)", noteEn: "Category Name (Required)" },
  { key: "location", header: "Location*", sample: "Dhaka, Dhaka", requiredBase: true, noteBn: "জেলা ও বিভাগ (যেমন: Dhaka, Dhaka) (আবশ্যক)", noteEn: "District, Division (Required)" },
  { key: "description", header: "Description*", sample: "আধুনিক বাণিজ্যিক ও শেয়ার বিনিয়োগ প্রজেক্ট, সকল নাগরিক সুবিধাসহ।", requiredBase: true, noteBn: "প্রজেক্টের বিস্তারিত বিবরণ (আবশ্যক)", noteEn: "Project Overview & Description (Required)" },
  { key: "totalInvestmentAmount", header: "Total Target (BDT)*", sample: 5000000, requiredBase: true, noteBn: "মোট বিনিয়োগ লক্ষ্য টাকায় (আবশ্যক)", noteEn: "Total Investment Target in BDT (Required)" },
  { key: "totalShares", header: "Total Shares*", sample: 100, requiredBase: true, noteBn: "মোট শেয়ার সংখ্যা (আবশ্যক)", noteEn: "Total Number of Shares (Required)" },
  { key: "bookedShares", header: "Booked Shares", sample: 10, noteBn: "আগে থেকে বুকড শেয়ার সংখ্যা (ঐচ্ছিক)", noteEn: "Already Booked Shares (Optional)" },
  { key: "pricePerShare", header: "Price Per Share (BDT)*", sample: 50000, requiredBase: true, noteBn: "প্রতি শেয়ারের মূল্য টাকায় (আবশ্যক)", noteEn: "Price Per Share in BDT (Required)" },
  { key: "minimumInvestment", header: "Minimum Investment (BDT)", sample: 50000, noteBn: "সর্বনিম্ন বিনিয়োগ টাকায় (ঐচ্ছিক)", noteEn: "Minimum Investment in BDT (Optional)" },
  { key: "expectedAnnualReturn", header: "Expected Annual Return (%)", sample: 14.5, noteBn: "প্রত্যাশিত বাৎসরিক রিটার্ন % (ঐচ্ছিক)", noteEn: "Expected Annual Return % (Optional)" },
  { key: "startDate", header: "Start Date (YYYY-MM-DD)*", sample: "2026-01-15", requiredBase: true, noteBn: "শুরুর তারিখ YYYY-MM-DD (আবশ্যক)", noteEn: "Start Date YYYY-MM-DD (Required)" },
  { key: "endDate", header: "End Date (YYYY-MM-DD)*", sample: "2028-12-31", requiredBase: true, noteBn: "সমাপ্তির তারিখ YYYY-MM-DD (আবশ্যক)", noteEn: "End Date YYYY-MM-DD (Required)" },
  { key: "approxSizeSqFt", header: "Flat Size (Sq. Ft)*", sample: 2100, requiredRealEstate: true, noteBn: "ফ্ল্যাট/শেয়ার প্রতি আয়তন Sq.Ft (রিয়েল এস্টেট/ল্যান্ড শেয়ারে আবশ্যক)", noteEn: "Flat/Unit Size in Sq.Ft (Required for Real Estate/Land Share)" },
  { key: "perSqFtRate", header: "Per Sq. Ft Cost (BDT)", sample: 2500, noteBn: "প্রতি স্কয়ার ফিট নির্মাণ ব্যয় (ঐচ্ছিক)", noteEn: "Construction Cost per Sq.Ft (Optional)" },
  { key: "totalApproxCost", header: "Construction Cost (BDT)*", sample: 5250000, requiredRealEstate: true, noteBn: "মোট নির্মাণ ব্যয় টাকায় (রিয়েল এস্টেট/ল্যান্ড শেয়ারে আবশ্যক)", noteEn: "Total Construction Cost in BDT (Required for Real Estate/Land Share)" },
  { key: "landSize", header: "Land Size*", sample: "10 Katha", requiredRealEstate: true, noteBn: "জমির পরিমাণ যেমন 10 Katha (রিয়েল এস্টেট/ল্যান্ড শেয়ারে আবশ্যক)", noteEn: "Land Size e.g. 10 Katha (Required for Real Estate/Land Share)" },
  { key: "proposedFlats", header: "Proposed Flats*", sample: 18, requiredRealEstate: true, noteBn: "প্রস্তাবিত ফ্ল্যাট সংখ্যা (রিয়েল এস্টেট/ল্যান্ড শেয়ারে আবশ্যক)", noteEn: "Proposed No. of Flats (Required for Real Estate/Land Share)" },
  { key: "apartmentsPerFloor", header: "Apartments Per Floor*", sample: 2, requiredRealEstate: true, noteBn: "প্রতি ফ্লোরে অ্যাপার্টমেন্ট সংখ্যা (রিয়েল এস্টেট/ল্যান্ড শেয়ারে আবশ্যক)", noteEn: "Apartments per Floor (Required for Real Estate/Land Share)" },
  { key: "landFacing", header: "Land Facing (North/South/East/West)*", sample: "South", requiredRealEstate: true, noteBn: "জমির মুখ: North, South, East বা West", noteEn: "Land Facing: North, South, East, or West" },
  { key: "cornerPlot", header: "Corner Plot (Yes/No)*", sample: "Yes", requiredRealEstate: true, noteBn: "কর্নার প্লট: Yes বা No", noteEn: "Corner Plot: Yes or No" },
  { key: "nearbyFacilities", header: "Nearby Facilities*", sample: "মসজিদ, স্কুল, হাসপাতাল, মেট্রো স্টেশন", requiredRealEstate: true, noteBn: "আশেপাশের সুবিধাসমূহ (রিয়েল এস্টেট/ল্যান্ড শেয়ারে আবশ্যক)", noteEn: "Nearby Facilities (Required for Real Estate/Land Share)" },
  { key: "handoverDate", header: "Handover Date (YYYY-MM-DD)*", sample: "2028-06-30", requiredRealEstate: true, noteBn: "হ্যান্ডওভার তারিখ YYYY-MM-DD", noteEn: "Handover Date YYYY-MM-DD" },
  { key: "entityType", header: "Entity Type (individual/community/organization)", sample: "organization", noteBn: "উদ্যোক্তার ধরন: individual, community বা organization", noteEn: "Entity Type: individual, community, or organization" },
  { key: "creatorName", header: "Creator Name", sample: "Fleek BD Admin", noteBn: "উদ্যোক্তার নাম", noteEn: "Creator Name" },
  { key: "creatorEmail", header: "Creator Email", sample: "owner@shareproject.com", noteBn: "উদ্যোক্তার ইমেইল", noteEn: "Creator Email" },
  { key: "creatorPhone", header: "Creator Phone", sample: "01700000000", noteBn: "উদ্যোক্তার মোবাইল নম্বর", noteEn: "Creator Phone" },
  { key: "nidNumber", header: "NID Number", sample: "1990123456789", noteBn: "জাতীয় পরিচয়পত্র নম্বর (Individual হলে)", noteEn: "NID Number (for Individual)" },
  { key: "profession", header: "Profession", sample: "Business", noteBn: "পেশা (Individual হলে)", noteEn: "Profession (for Individual)" },
  { key: "designation", header: "Designation", sample: "Managing Director", noteBn: "পদবি", noteEn: "Designation" },
  { key: "companyName", header: "Company / Community Name", sample: "Malikana Builders Ltd.", noteBn: "কোম্পানি বা কমিউনিটির নাম", noteEn: "Company or Community Name" },
  { key: "memberCount", header: "Community Member Count", sample: 0, noteBn: "সদস্য সংখ্যা (Community হলে)", noteEn: "Member Count (for Community)" },
  { key: "communityRegNo", header: "Community Reg No", sample: "", noteBn: "কমিউনিটি রেজিস্ট্রেশন নম্বর (ঐচ্ছিক)", noteEn: "Community Reg No (Optional)" },
  { key: "communityPurpose", header: "Community Purpose", sample: "", noteBn: "কমিউনিটির উদ্দেশ্য (ঐচ্ছিক)", noteEn: "Community Purpose (Optional)" },
  { key: "businessType", header: "Business Type", sample: "Private Limited Company", noteBn: "ব্যবসার ধরন (Organization হলে)", noteEn: "Business Type (for Organization)" },
  { key: "tradeLicenseNo", header: "Trade License No", sample: "TRAD/DNCC/001234", noteBn: "ট্রেড লাইসেন্স নম্বর", noteEn: "Trade License No" },
  { key: "tinBinNo", header: "TIN / BIN No", sample: "123456789012", noteBn: "TIN / BIN নম্বর", noteEn: "TIN / BIN No" },
  { key: "websiteUrl", header: "Website URL", sample: "https://malikana.com", noteBn: "ওয়েবসাইট লিংক", noteEn: "Website URL" },
  { key: "socialLink", header: "Social / Facebook Link", sample: "https://facebook.com/malikana", noteBn: "ফেসবুক / সোশ্যাল লিংক", noteEn: "Social / Facebook Link" },
  { key: "officeAddress", header: "Office / Present Address", sample: "গুলশান-২, ঢাকা ১২১২", noteBn: "অফিস বা বর্তমান ঠিকানা", noteEn: "Office or Present Address" },
];

// ── Minimal CRC32 + Store-mode ZIP builder (works natively in Excel & Google Sheets) ──
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function escapeXml(val: string | number): string {
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colLetter(index: number): string {
  let s = "";
  let n = index + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function buildSheetXml(rows: Array<Array<string | number>>, headerStyled = true): string {
  const rowXml = rows
    .map((cells, rIdx) => {
      const cellsXml = cells
        .map((val, cIdx) => {
          const ref = `${colLetter(cIdx)}${rIdx + 1}`;
          const style = rIdx === 0 && headerStyled ? ' s="1"' : "";
          if (typeof val === "number" && Number.isFinite(val)) {
            return `<c r="${ref}"${style}><v>${val}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"${style}><is><t>${escapeXml(val ?? "")}</t></is></c>`;
        })
        .join("");
      return `<row r="${rIdx + 1}">${cellsXml}</row>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetData>${rowXml}</sheetData>
</worksheet>`;
}

function createZipBytes(files: Array<{ name: string; content: string }>): Uint8Array {
  const enc = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const dataBytes = enc.encode(f.content);
    const crc = crc32(dataBytes);

    const local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // Store
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    local.set(dataBytes, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const out = new Uint8Array(offset + centralSize + eocd.length);
  let pos = 0;
  for (const p of localParts) {
    out.set(p, pos);
    pos += p.length;
  }
  for (const p of centralParts) {
    out.set(p, pos);
    pos += p.length;
  }
  out.set(eocd, pos);
  return out;
}

export function downloadSampleProjectExcel(
  categories: Array<{ id: number; name: string }> = [],
  selectedCategoryId?: number,
) {
  const matchedCat =
    categories.find((c) => c.id === selectedCategoryId)?.name ||
    categories[0]?.name ||
    "Commercial Real Estate";

  const headers = PROJECT_EXCEL_COLUMNS.map((c) => c.header);
  const sampleRow = PROJECT_EXCEL_COLUMNS.map((c) =>
    c.key === "category" ? matchedCat : c.sample,
  );

  const guideRows: Array<Array<string | number>> = [
    ["Column Header", "Field Key", "Required Rule", "Description (Bangla)", "Description (English)"],
    ...PROJECT_EXCEL_COLUMNS.map((c) => [
      c.header,
      c.key,
      c.requiredBase
        ? "Required (All Categories)"
        : c.requiredRealEstate
          ? "Required (Real Estate / Land Share / Flat / Hotel)"
          : "Optional",
      c.noteBn,
      c.noteEn,
    ]),
  ];

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF059669"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>`;

  const files = [
    {
      name: "[Content_Types].xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`,
    },
    {
      name: "_rels/.rels",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
    },
    {
      name: "xl/workbook.xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Project_Data" sheetId="1" r:id="rId1"/>
    <sheet name="Field_Guide" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`,
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
    },
    { name: "xl/styles.xml", content: stylesXml },
    { name: "xl/worksheets/sheet1.xml", content: buildSheetXml([headers, sampleRow]) },
    { name: "xl/worksheets/sheet2.xml", content: buildSheetXml(guideRows) },
  ];

  const zipBytes = createZipBytes(files);
  const blob = new Blob([zipBytes as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "project-import-sample.xlsx";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ── .xlsx & .csv Parser ────────────────────────────────────────────────────────
async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Browser does not support DecompressionStream for compressed .xlsx files.");
  }
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  await writer.write(data as unknown as BufferSource);
  await writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

async function unzipXlsxEntries(buffer: ArrayBuffer): Promise<Map<string, string>> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const dec = new TextDecoder("utf-8");
  const result = new Map<string, string>();

  // Locate End of Central Directory (PK\x05\x06)
  let eocdPos = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) {
    throw new Error("Invalid .xlsx file (ZIP header not found).");
  }

  const cdCount = view.getUint16(eocdPos + 10, true);
  let cdOffset = view.getUint32(eocdPos + 16, true);

  for (let i = 0; i < cdCount; i++) {
    if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localOffset = view.getUint32(cdOffset + 42, true);
    const name = dec.decode(bytes.slice(cdOffset + 46, cdOffset + 46 + nameLen));
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (!name.endsWith(".xml")) continue;
    if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 0x04034b50) continue;

    const lNameLen = view.getUint16(localOffset + 26, true);
    const lExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const rawSlice = bytes.slice(dataStart, dataStart + compSize);

    let unpacked: Uint8Array;
    if (method === 0) {
      unpacked = rawSlice;
    } else if (method === 8) {
      unpacked = await inflateRaw(rawSlice);
    } else {
      continue;
    }
    result.set(name, dec.decode(unpacked));
  }

  return result;
}

function colRefToIndex(ref: string): number {
  const letters = ref.replace(/[^A-Z]/gi, "").toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, col - 1);
}

function excelSerialToIsoDate(serial: number): string {
  if (!Number.isFinite(serial) || serial < 20000 || serial > 90000) return String(serial);
  const utcDays = Math.floor(serial - 25569);
  const d = new Date(utcDays * 86400 * 1000);
  return Number.isNaN(d.getTime()) ? String(serial) : d.toISOString().slice(0, 10);
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cur.trim());
      cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cur.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cur = "";
    } else {
      cur += ch;
    }
  }
  row.push(cur.trim());
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

export async function parseProjectExcelFile(file: File): Promise<Record<string, string>> {
  const fileName = file.name.toLowerCase();
  let tableRows: string[][] = [];

  if (fileName.endsWith(".csv")) {
    const txt = await file.text();
    tableRows = parseCsvRows(txt);
  } else {
    const buf = await file.arrayBuffer();
    const entries = await unzipXlsxEntries(buf);
    const parser = new DOMParser();

    const sharedStrings: string[] = [];
    const ssXml = entries.get("xl/sharedStrings.xml");
    if (ssXml) {
      const ssDoc = parser.parseFromString(ssXml, "application/xml");
      const siNodes = Array.from(ssDoc.getElementsByTagName("si"));
      for (const si of siNodes) {
        const ts = Array.from(si.getElementsByTagName("t"));
        sharedStrings.push(ts.map((t) => t.textContent || "").join(""));
      }
    }

    const sheetXml =
      entries.get("xl/worksheets/sheet1.xml") ||
      Array.from(entries.entries()).find(([k]) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))?.[1];
    if (!sheetXml) {
      throw new Error("No worksheet found inside the Excel file.");
    }

    const doc = parser.parseFromString(sheetXml, "application/xml");
    const rowNodes = Array.from(doc.getElementsByTagName("row"));
    for (const rNode of rowNodes) {
      const rowArr: string[] = [];
      const cells = Array.from(rNode.getElementsByTagName("c"));
      for (const cNode of cells) {
        const ref = cNode.getAttribute("r") || "";
        const colIdx = ref ? colRefToIndex(ref) : rowArr.length;
        const type = cNode.getAttribute("t") || "";
        let value = "";
        if (type === "s") {
          const v = cNode.getElementsByTagName("v")[0]?.textContent || "";
          value = sharedStrings[Number(v)] ?? "";
        } else if (type === "inlineStr") {
          const ts = Array.from(cNode.getElementsByTagName("t"));
          value = ts.map((t) => t.textContent || "").join("");
        } else {
          value = cNode.getElementsByTagName("v")[0]?.textContent || "";
        }
        rowArr[colIdx] = value.trim();
      }
      if (rowArr.some((v) => v && v.trim() !== "")) {
        tableRows.push(rowArr);
      }
    }
  }

  if (tableRows.length < 2) {
    throw new Error("Excel file must contain a header row and at least one project data row.");
  }

  const headers = tableRows[0];
  const dataRow = tableRows[1];
  const normalizeHeader = (h: string) =>
    h.toLowerCase().replace(/\*|\([^)]*\)|[^a-z0-9]/g, "");

  const headerToKey = new Map<string, string>();
  for (const col of PROJECT_EXCEL_COLUMNS) {
    headerToKey.set(normalizeHeader(col.key), col.key);
    headerToKey.set(normalizeHeader(col.header), col.key);
  }

  const mapped: Record<string, string> = {};
  headers.forEach((rawHeader, idx) => {
    if (!rawHeader) return;
    const norm = normalizeHeader(rawHeader);
    const key = headerToKey.get(norm);
    if (key) {
      let val = String(dataRow[idx] ?? "").trim();
      if (
        (key === "startDate" || key === "endDate" || key === "handoverDate") &&
        /^\d{5}(\.\d+)?$/.test(val)
      ) {
        val = excelSerialToIsoDate(Number(val));
      }
      mapped[key] = val;
    }
  });

  return mapped;
}

export function validateAndMapProjectExcel(
  raw: Record<string, string>,
  categories: Array<{ id: number; name: string }>,
  fallbackCategoryId?: number,
) {
  const catInput = (raw.category || "").trim().toLowerCase();
  const matchedCategory = catInput
    ? categories.find(
        (c) =>
          c.name.toLowerCase() === catInput ||
          c.name.toLowerCase().includes(catInput) ||
          catInput.includes(c.name.toLowerCase()) ||
          String(c.id) === catInput,
      )
    : categories.find((c) => c.id === fallbackCategoryId);

  const categoryId = matchedCategory?.id || fallbackCategoryId || 0;
  const categoryName = matchedCategory?.name || raw.category || "";
  const isRealEstateCategory =
    !categoryName ||
    /real estate|land|flat|apartment|resort|hotel|property|tower|housing|commercial/i.test(
      categoryName,
    );

  const missingFields: Array<{ key: string; labelBn: string; labelEn: string }> = [];
  const checkReq = (val: string | number | undefined, key: string, labelBn: string, labelEn: string, numeric = false) => {
    const s = String(val ?? "").trim();
    if (!s || (numeric && !(Number(s) > 0))) {
      missingFields.push({ key, labelBn, labelEn });
    }
  };

  checkReq(raw.name, "name", "প্রজেক্টের নাম (Project Name)", "Project Name");
  if (!categoryId) {
    missingFields.push({
      key: "category",
      labelBn: "সঠিক ক্যাটাগরি (Category)",
      labelEn: "Valid Category",
    });
  }
  checkReq(raw.location, "location", "লোকেশন (Location)", "Location");
  checkReq(raw.description, "description", "বিবরণ (Description)", "Description");
  checkReq(raw.totalInvestmentAmount, "totalInvestmentAmount", "মোট বিনিয়োগ লক্ষ্য (Total Target)", "Total Target (BDT)", true);
  checkReq(raw.totalShares, "totalShares", "মোট শেয়ার সংখ্যা (Total Shares)", "Total Shares", true);
  checkReq(raw.pricePerShare, "pricePerShare", "প্রতি শেয়ার মূল্য (Price Per Share)", "Price Per Share", true);
  checkReq(raw.startDate, "startDate", "শুরুর তারিখ (Start Date)", "Start Date");
  checkReq(raw.endDate, "endDate", "সমাপ্তির তারিখ (End Date)", "End Date");

  if (isRealEstateCategory) {
    checkReq(raw.approxSizeSqFt, "approxSizeSqFt", "ফ্ল্যাট সাইজ Sq.Ft (Flat Size)", "Flat Size (Sq.Ft)", true);
    checkReq(raw.totalApproxCost, "totalApproxCost", "নির্মাণ ব্যয় (Construction Cost)", "Construction Cost", true);
    checkReq(raw.landSize, "landSize", "জমির পরিমাণ (Land Size)", "Land Size");
    checkReq(raw.proposedFlats, "proposedFlats", "প্রস্তাবিত ফ্ল্যাট (Proposed Flats)", "Proposed Flats", true);
    checkReq(raw.apartmentsPerFloor, "apartmentsPerFloor", "প্রতি ফ্লোরে অ্যাপার্টমেন্ট", "Apartments Per Floor", true);
    checkReq(raw.landFacing, "landFacing", "জমির মুখ (Land Facing)", "Land Facing");
    checkReq(raw.cornerPlot, "cornerPlot", "কর্নার প্লট (Corner Plot)", "Corner Plot");
    checkReq(raw.nearbyFacilities, "nearbyFacilities", "আশেপাশের সুবিধা (Nearby Facilities)", "Nearby Facilities");
    checkReq(raw.handoverDate, "handoverDate", "হ্যান্ডওভার তারিখ (Handover Date)", "Handover Date");
  }

  const rawEntity = String(raw.entityType || "").toLowerCase().trim();
  const entityType: "individual" | "community" | "organization" =
    rawEntity === "organization" || rawEntity === "organisation"
      ? "organization"
      : rawEntity === "community"
        ? "community"
        : "individual";

  return {
    ok: missingFields.length === 0,
    missingFields,
    matchedCategoryName: categoryName,
    formValues: {
      name: raw.name || "",
      categoryId,
      description: raw.description || "",
      location: raw.location || "",
      approxSizeSqFt: Number(raw.approxSizeSqFt || 0),
      perSqFtRate: Number(raw.perSqFtRate || 0),
      totalApproxCost: Number(raw.totalApproxCost || 0),
      landSize: raw.landSize || "",
      proposedFlats: Math.floor(Number(raw.proposedFlats || 0)),
      apartmentsPerFloor: Math.floor(Number(raw.apartmentsPerFloor || 0)),
      landFacing: raw.landFacing || "",
      cornerPlot: raw.cornerPlot || "",
      nearbyFacilities: raw.nearbyFacilities || "",
      handoverDate: raw.handoverDate || "",
      totalInvestmentAmount: Number(raw.totalInvestmentAmount || 0),
      totalShares: Math.floor(Number(raw.totalShares || 0)),
      bookedShares: Math.max(0, Math.floor(Number(raw.bookedShares || 0))),
      pricePerShare: Number(raw.pricePerShare || 0),
      minimumInvestment: Number(raw.minimumInvestment || 0),
      expectedAnnualReturn: Number(raw.expectedAnnualReturn || 0),
      startDate: raw.startDate || "",
      endDate: raw.endDate || "",
    },
    entityType,
    entityValues: {
      creatorName: raw.creatorName || "",
      creatorEmail: raw.creatorEmail || "",
      creatorPhone: raw.creatorPhone || "",
      nidNumber: raw.nidNumber || "",
      profession: raw.profession || "",
      designation: raw.designation || "",
      companyName: raw.companyName || "",
      memberCount: Math.floor(Number(raw.memberCount || 0)),
      communityRegNo: raw.communityRegNo || "",
      communityPurpose: raw.communityPurpose || "",
      businessType: raw.businessType || "Private Limited Company",
      tradeLicenseNo: raw.tradeLicenseNo || "",
      tinBinNo: raw.tinBinNo || "",
      websiteUrl: raw.websiteUrl || "",
      socialLink: raw.socialLink || "",
      officeAddress: raw.officeAddress || "",
    },
  };
}
