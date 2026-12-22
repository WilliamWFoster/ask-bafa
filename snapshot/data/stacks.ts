// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/stacks.ts at origin/main ade8cac, taken 2026-12-22.
// Do not edit. Re-run `npm run snapshot` to refresh.

/**
 * Custodian-first stack pages (PREVIEW, Nov 17, 2026). Every row repeats what Schwab's provider
 * directory lists and what the vendor's own page says the connection does, with the URL and the
 * date we read it. "Not checked" means we did not open the vendor's own Schwab page; it is never a guess.
 * Money never touches this list: no vendor paid to appear, and no row links out through an affiliate URL.
 */
export type StackLayer = "Portfolio management and reporting" | "CRM" | "Financial planning" | "AI and research on top";

export type StackRow = {
  name: string;
  toolSlug?: string; // BAFA /tools/<slug>/ page, when we have one
  layer: StackLayer;
  schwabListing: string; // exactly the "Schwab Integration & Programs" column, or a note when blank
  connection: string; // what the vendor says moves, in plain words
  source: { label: string; url: string };
  extraSources?: { label: string; url: string }[];
  checked: string; // date we read the vendor page
};

export const SCHWAB_CHECKED = { iso: "2026-11-17", label: "November 17, 2026" };
export const SCHWAB_DIRECTORY_URL = "https://advisorservices.schwab.com/provider-solutions";
export const SCHWAB_DIRECTORY_COUNT = 505;

export const schwabRows: StackRow[] = [
  // Portfolio management and reporting
  { name: "Orion", toolSlug: "orion", layer: "Portfolio management and reporting",
    schwabListing: "API, daily data files, single sign-on, trading",
    connection: "Orion's site lists single sign-on to the Charles Schwab Advisor Center, real-time data from the OpenView Gateway in an Insight dashboard, and a digital account opening process that sends new account information, change of address and service requests from Orion to Schwab. Points of integration also include access to Schwab data within Orion, access to Orion account-level data, New Account Center integration, the Orion client portal, and trade files.",
    source: { label: "Orion Advisor Technology: Charles Schwab integration", url: "https://orion.com/advisor-tech" }, checked: "Nov 17, 2026" },
  { name: "Black Diamond (SS&C)", layer: "Portfolio management and reporting",
    schwabListing: "API, daily data files, single sign-on, trading",
    connection: "Single sign-on, straight-through trading over FIX, cost-basis sync, custodian alerts, statements and tax documents, fee sync, service requests, digital account opening, intraday data and money movement (from an SS&C product brief, 2026).",
    source: { label: "SS&C Black Diamond + Schwab integrations brief (PDF)", url: "https://www.sscblackdiamond.com/media/30ujzza4/black-diamond-plus-schwab-integrations-brief.pdf" }, checked: "Nov 17, 2026" },
  { name: "Addepar", toolSlug: "addepar", layer: "Portfolio management and reporting",
    schwabListing: "API, daily data files, single sign-on, trading",
    connection: "Not checked on Addepar's own site yet. Schwab's directory lists all four integration types.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },
  { name: "Envestnet Tamarac", layer: "Portfolio management and reporting",
    schwabListing: "Reporting and Trading: API, daily data files, single sign-on, trading",
    connection: "Tamarac's help center documents a Schwab OpenView Gateway integration alongside direct Fidelity and Pershing connections.",
    source: { label: "Tamarac help: custodian integrations", url: "https://help.tamaracinc.com/help/content/tamarac_reporting/integrations/custodian_integrations/learn_more_about_custodian_integrations.htm" }, checked: "Nov 17, 2026" },
  { name: "Advyzon", toolSlug: "advyzon", layer: "Portfolio management and reporting",
    schwabListing: "API, daily data files, single sign-on, trading",
    connection: "Not checked on Advyzon's own Schwab page yet. Advyzon's site describes it as an all-in-one platform (CRM, reporting, billing, trading).",
    source: { label: "Advyzon features", url: "https://main.advyzon.com/main/features.html" }, checked: "Nov 17, 2026" },

  // CRM
  { name: "Redtail CRM", toolSlug: "redtail", layer: "CRM",
    schwabListing: "API, daily data files",
    connection: "Not checked on a current Redtail Schwab help page. Schwab's directory lists API and daily data files for Redtail. Redtail has been owned by Orion since June 2022.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },
  { name: "Wealthbox", toolSlug: "wealthbox", layer: "CRM",
    schwabListing: "Daily data files, single sign-on",
    connection: "Single sign-on, plus account details, positions and transactions for Schwab accounts shown on the Wealthbox contact record.",
    source: { label: "Wealthbox integrations", url: "https://www.wealthbox.com/integrations/" }, checked: "Nov 17, 2026" },
  { name: "Salesforce Financial Services Cloud", toolSlug: "salesforce-financial-services-cloud", layer: "CRM",
    schwabListing: "Schwab's own app: API, daily data files, single sign-on",
    connection: "Schwab publishes a \"Schwab Advisor Center Integration for Salesforce\" app: a daily download of account details, restrictions, balances and alerts into your Salesforce org, plus opening new Schwab accounts and updating client information.",
    source: { label: "Schwab provider directory: Salesforce app", url: "https://advisorservices.schwab.com/node/106296" }, checked: "Nov 17, 2026" },
  { name: "Practifi", toolSlug: "practifi", layer: "CRM",
    schwabListing: "API, single sign-on",
    connection: "Not checked on Practifi's own site yet.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },

  // Planning
  { name: "eMoney (emX)", toolSlug: "emoney", layer: "Financial planning",
    schwabListing: "API, single sign-on, daily data files",
    connection: "Not checked on eMoney's own Schwab page yet.",
    source: { label: "Schwab provider directory: emX", url: "https://advisorservices.schwab.com/provider-solutions/emX" }, checked: "Nov 17, 2026" },
  { name: "RightCapital", toolSlug: "rightcapital", layer: "Financial planning",
    schwabListing: "API, daily data files",
    connection: "Position-level account data, updated Tuesday through Saturday (file feed; a faster-to-set-up Schwab API option also exists), after you request a Schwab Data Access Agreement. RightCapital says the file-feed setup usually takes 3 to 5 business days.",
    source: { label: "RightCapital help: Charles Schwab", url: "https://help.rightcapital.com/integrations/asset-custodians/charles-schwab" }, checked: "Nov 17, 2026" },
  { name: "MoneyGuide", toolSlug: "moneyguide", layer: "Financial planning",
    schwabListing: "API",
    connection: "Not checked on MoneyGuide's own site yet.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },
  { name: "Income Lab", toolSlug: "income-lab", layer: "Financial planning",
    schwabListing: "API, daily data files",
    connection: "Not checked on Income Lab's own site yet.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },
  { name: "Holistiplan", toolSlug: "holistiplan", layer: "Financial planning",
    schwabListing: "Listed, no integration type shown",
    connection: "No direct Schwab data link listed. It connects through the CRM instead (Redtail and Wealthbox both list it) and through Jump.",
    source: { label: "Jump integrations", url: "https://jump.ai/integrations" },
    extraSources: [
      { label: "Redtail integrations (lists Holistiplan)", url: "https://www.redtailtechnology.com/integrations/" },
      { label: "Wealthbox integrations (lists Holistiplan)", url: "https://www.wealthbox.com/integrations/" },
    ], checked: "Nov 17, 2026" },

  // AI and research
  { name: "Zocks", toolSlug: "zocks", layer: "AI and research on top",
    schwabListing: "API",
    connection: "Authorize your Schwab Advisor Center login in Zocks, and it pulls balances, holdings, transactions, cost basis and gains into meeting prep.",
    source: { label: "Zocks help: Schwab Advisor Services integration", url: "https://help.zocks.io/en/articles/17741866-schwab-advisor-services-integration-with-zocks" }, checked: "Nov 17, 2026" },
  { name: "Jump", toolSlug: "jump", layer: "AI and research on top",
    schwabListing: "Listed, no integration type shown",
    connection: "Jump's own page says it brings Schwab account data, alerts and in-flight service updates into pre-meeting prep. Schwab's directory doesn't show an integration type for Jump, so ask which data moves.",
    source: { label: "Jump integrations", url: "https://jump.ai/integrations" }, checked: "Nov 17, 2026" },
  { name: "Zeplyn", toolSlug: "zeplyn", layer: "AI and research on top",
    schwabListing: "Agent Nexus: API. Meeting Assistant: none shown",
    connection: "Not checked on Zeplyn's own site yet.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },
  { name: "Koyfin", toolSlug: "koyfin", layer: "AI and research on top",
    schwabListing: "Daily data files",
    connection: "Sign a Data Access Agreement in Schwab Advisor Center and Koyfin imports current holdings (not transaction history) overnight. Koyfin says activation can take up to 4 business days. One custodian on Advisor Core, several on Advisor Pro.",
    source: { label: "Koyfin help: Schwab Advisor Center integration", url: "https://www.koyfin.com/help/schwab-advisor-integration/" }, checked: "Nov 17, 2026" },
  { name: "Nitrogen", toolSlug: "nitrogen", layer: "AI and research on top",
    schwabListing: "API, daily data files",
    connection: "Not checked on Nitrogen's own site yet.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },
  { name: "YCharts", toolSlug: "ycharts", layer: "AI and research on top",
    schwabListing: "API, single sign-on",
    connection: "Not checked on YCharts' own site yet.",
    source: { label: "Schwab provider directory", url: SCHWAB_DIRECTORY_URL }, checked: "Nov 17, 2026" },
];

/** Rows whose connection does not start with "Not checked" — we opened that vendor's own page. */
export const schwabVendorPagesOpened = schwabRows.filter((r) => !r.connection.startsWith("Not checked")).length;

export type Blueprint = { name: string; fit: string; layers: string[]; why: string; watch: string; sources: { label: string; url: string }[] };

export const schwabBlueprints: Blueprint[] = [
  { name: "Schwab + Orion + Redtail", fit: "Firms that want one vendor behind reporting, trading and CRM",
    layers: ["Custody: Schwab", "Reporting, billing, trading: Orion", "CRM: Redtail (owned by Orion)", "Planning: eMoney, MoneyGuide or RightCapital (all three list Orion links)", "AI on top: Jump or Zocks (both list Orion and Schwab links)"],
    why: "Orion's site lists single sign-on, real-time OpenView Gateway data in Insight, digital account opening, address changes and service requests with Schwab, and Schwab's directory lists API and daily data files for Redtail.",
    watch: "Orion announced a new fee on outside vendors that read Orion and Redtail data, reported at $24,000 to $240,000 a year (Kitces, Nov 2, 2026). Ask your AI and planning vendors whether their price will change.",
    sources: [
      { label: "Orion Advisor Technology: Charles Schwab integration", url: "https://orion.com/advisor-tech" },
      { label: "Kitces #AdvisorTech, November 2026", url: "https://www.kitces.com/blog/the-latest-in-financial-advisortech-november-2026-orion-integration-nevis-pershing-wove-ai-tools-for-advisors-cost/" },
      { label: "eMoney integrations", url: "https://emoneyadvisor.com/why-emoney/integrations/" },
      { label: "MoneyGuide integrations", url: "https://www.moneyguidepro.com/ifa/home/integrationpartners" },
      { label: "RightCapital help: Orion", url: "https://help.rightcapital.com/integrations/aggregators/orion" },
      { label: "Jump integrations", url: "https://jump.ai/integrations" },
      { label: "Zocks help: Orion integration", url: "https://help.zocks.io/en/articles/11971763-orion-portfolio-accounting-reporting-integration-with-zocks" },
    ] },
  { name: "Schwab + Black Diamond + Wealthbox", fit: "Firms that want deep custodial workflows in reporting and a simpler CRM",
    layers: ["Custody: Schwab", "Reporting, rebalancing, portal: Black Diamond", "CRM: Wealthbox", "Planning: RightCapital or eMoney", "AI on top: Jump (lists Black Diamond and Wealthbox)"],
    why: "Black Diamond's brief lists FIX trading, cost-basis sync, statements and account opening with Schwab. Wealthbox shows Schwab positions and transactions on the contact record and also lists Black Diamond.",
    watch: "Two vendors means two contracts and two support lines. Check that the Black Diamond to Wealthbox link moves the fields your team actually uses.",
    sources: [
      { label: "Black Diamond + Schwab brief", url: "https://www.sscblackdiamond.com/media/30ujzza4/black-diamond-plus-schwab-integrations-brief.pdf" },
      { label: "Wealthbox integrations", url: "https://www.wealthbox.com/integrations/" },
    ] },
  { name: "Schwab + Salesforce + Tamarac or Addepar", fit: "Larger or multi-custodian firms with operations staff",
    layers: ["Custody: Schwab (often alongside Fidelity or Pershing)", "Reporting: Tamarac or Addepar", "CRM: Salesforce Financial Services Cloud, with Schwab's own Salesforce app", "AI on top: Jump (lists Salesforce) or Zocks"],
    why: "Tamarac connects directly to Schwab, Fidelity and Pershing. Schwab publishes its own Salesforce app for account details and alerts.",
    watch: "Salesforce needs configuring and an admin. Budget for setup help as well as licenses.",
    sources: [
      { label: "Tamarac custodian integrations", url: "https://help.tamaracinc.com/help/content/tamarac_reporting/integrations/custodian_integrations/learn_more_about_custodian_integrations.htm" },
      { label: "Schwab Advisor Center Integration for Salesforce", url: "https://advisorservices.schwab.com/node/106296" },
    ] },
];

export const schwabSources: { label: string; url: string }[] = [
  { label: "Schwab Advisor Services provider directory (505 listings)", url: SCHWAB_DIRECTORY_URL },
  { label: "Schwab: API integration through Schwab OpenView Gateway", url: "https://advisorservices.schwab.com/managing-your-business/tech-integration/api-integration" },
  { label: "Kitces Research: the technology advisors actually use and like (2025)", url: "https://www.kitces.com/kitces-report-independent-financial-advisor-technology-fintech-software-tools-research/" },
  { label: "T3/Inside Information 2026 Software Survey findings", url: "https://t3technologyhub.com/live-from-t3-key-wealthtech-and-ai-findings-from-the-2026-t3-inside-information-software-survey/" },
  { label: "Orion: Our Brands (Redtail, acquired 2022)", url: "https://orion.com/our-brands" },
  { label: "Orion completes acquisition of Redtail (June 6, 2022)", url: "https://www.businesswire.com/news/home/20220606005715/en/Orion-Completes-Acquisition-of-Redtail-Technology" },
];
