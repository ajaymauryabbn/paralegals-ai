const BASE_URL = "https://www.courtlistener.com/api/rest/v4";

export interface CourtCase {
  id: number;
  caseName: string;
  citations: string[];
  courtId: string;
  courtCitation: string;
  dateFiled: string;
  snippet: string;
  absoluteUrl: string;
}

export const JURISDICTION_OPTIONS = [
  { value: "all", label: "All Federal Courts" },
  { value: "scotus", label: "U.S. Supreme Court" },
  { value: "ca9", label: "9th Circuit" },
  { value: "ca5", label: "5th Circuit" },
  { value: "ca2", label: "2nd Circuit" },
  { value: "ca11", label: "11th Circuit" },
  { value: "ca4", label: "4th Circuit" },
  { value: "ca7", label: "7th Circuit" },
  { value: "ca1", label: "1st Circuit" },
  { value: "ca3", label: "3rd Circuit" },
  { value: "ca6", label: "6th Circuit" },
  { value: "ca8", label: "8th Circuit" },
  { value: "ca10", label: "10th Circuit" },
  { value: "cadc", label: "D.C. Circuit" },
  { value: "cafc", label: "Federal Circuit" },
] as const;

export const PRACTICE_AREA_OPTIONS = [
  { value: "general", label: "General Federal" },
  { value: "immigration", label: "Immigration" },
  { value: "civil_rights", label: "Civil Rights" },
  { value: "criminal", label: "Criminal Defense" },
  { value: "employment", label: "Employment" },
  { value: "bankruptcy", label: "Bankruptcy" },
  { value: "contracts", label: "Contracts" },
  { value: "torts", label: "Torts / Personal Injury" },
] as const;

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export async function searchCases(
  query: string,
  jurisdiction: string
): Promise<CourtCase[]> {
  const params = new URLSearchParams({
    q: query,
    type: "o",
    order_by: "score desc",
    stat_Precedential: "on",
    page_size: "8",
  });

  if (jurisdiction && jurisdiction !== "all") {
    params.set("court", jurisdiction);
  }

  const res = await fetch(`${BASE_URL}/search/?${params}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "ParalegalsAI/1.0 (legal-research-tool)",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`CourtListener search failed: ${res.status}`);
  }

  const data = await res.json();

  return (data.results ?? []).map(
    (r: Record<string, unknown>): CourtCase => ({
      id: Number(r.cluster_id ?? r.id),
      caseName: String(r.case_name ?? r.caseName ?? "Unknown Case"),
      citations: Array.isArray(r.citation) ? r.citation.map(String) : [],
      courtId: String(r.court_id ?? r.court ?? ""),
      courtCitation: String(r.court_citation_string ?? r.court_id ?? ""),
      dateFiled: String(r.date_filed ?? ""),
      snippet: stripHtml(String(r.snippet ?? "")),
      absoluteUrl: String(r.absolute_url ?? ""),
    })
  );
}

// Verify a case exists by searching for its name
export async function verifyCaseName(caseName: string): Promise<boolean> {
  const searchTerm = caseName.split(",")[0]?.trim() ?? caseName;
  const params = new URLSearchParams({
    q: `"${searchTerm}"`,
    type: "o",
    page_size: "3",
    stat_Precedential: "on",
  });

  try {
    const res = await fetch(`${BASE_URL}/search/?${params}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "ParalegalsAI/1.0",
      },
    });
    if (!res.ok) return false;
    const data = await res.json();
    return (data.count ?? 0) > 0;
  } catch {
    return false;
  }
}
