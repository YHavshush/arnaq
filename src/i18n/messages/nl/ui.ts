import type { Sentence } from "../../types";
import type { ui as en } from "../en/ui";

const plain = (text: string) => ({ text });
const em = (text: string) => ({ text, em: true });

export const ui: typeof en = {
  brand: "arnaq",
  skipToContent: "Naar de inhoud",
  nav: {
    label: "Hoofdmenu",
    overview: "vandaag",
    forecast: "vooruit",
    fixedCosts: "vast",
    upload: "toevoegen",
    settings: "Instellingen",
    toSort: (n: number) => `${n} te sorteren`,
  },
  theme: {
    choose: "Thema kiezen",
    group: "Thema",
    system: "Systeem",
    light: "Licht",
    dark: "Donker",
  },
  language: { choose: "Taal kiezen", group: "Taal" },
  common: {
    cancel: "Annuleren",
    unknown: "Onbekend",
    noConnection: "Geen verbinding. Probeer het opnieuw.",
    somethingWrong: (status: number) => `Er ging iets mis (${status}).`,
    slide: {
      remove: "Schuif om te verwijderen",
      restore: "Schuif om te herstellen",
      erase: "Schuif om te wissen",
    },
    uploadStatement: "Afschrift uploaden",
  },
  states: {
    loading: {
      overview: "Overzicht wordt geladen",
      forecast: "Prognose wordt geladen",
      fixedCosts: "Vaste posten worden geladen",
      upload: "Upload wordt geladen",
      budget: "Budget wordt geladen",
      settings: "Instellingen worden geladen",
      plan: "Plan wordt geladen",
    },
    errorTitle: "Dit lukt even niet",
    errorBody:
      "Er ging iets mis bij het ophalen van je gegevens. Er is niets kwijt; probeer het zo nog eens.",
    retry: "Opnieuw proberen",
  },
  step: { to: (month: string) => `Naar ${month}` },
  netWorth: {
    where: "Waar je geld staat",
    now: "nu",
    savingsName: "Sparen",
    nowCaption: "vermogen nu",
    ringLabel: (total: string, parts: string) => `Vermogen nu ${total}: ${parts}`,
    btwOwed: "Btw die je nog moet betalen",
    btwSpare: "Btw opzij gezet, over",
    incomeTaxOwed: "Inkomstenbelasting die je nog moet betalen",
    incomeTaxSpare: "Inkomstenbelasting opzij gezet, over",
  },
  category: {
    back: "Vandaag",
    ofBudget: (budget: string) => `van ${budget} budget`,
    over: (amount: string) => `${amount} over`,
    count: (n: number) => `${n} ${n === 1 ? "transactie" : "transacties"}`,
    fixedRow: "Vaste last, betaald",
    split: (fixed: string, other: string) => `${fixed} vaste lasten, ${other} niet vast`,
    empty: "Deze maand staat hier niets in.",
    hint: "Tik op een rij om hem naar een andere categorie te verplaatsen.",
    moving: "Verplaatsen…",
    moved: "Verplaatst",
    moveTitle: (name: string) => `Categorie voor ${name}`,
    probably: (name: string) => `Waarschijnlijk ${name}?`,
    source: {
      user: "Jouw keuze",
      learned: "Geleerde winkel",
      rule: "Via regel gesorteerd",
      recurring: "Vaste post",
      catalog: "Automatisch gesorteerd",
      history: "Automatisch gesorteerd",
      model: "Slim sorteren",
      confirmed: "Bevestigd",
      undone: "Ongedaan gemaakt",
    } as Record<string, string>,
  },
  btw: {
    title: (quarter: string) => `BTW ${quarter}`,
    aside: "de BTW in wat binnenkomt",
    pocketOf: (pocket: string, owed: string) => `${pocket} van ${owed}`,
    owed: "BTW opzij te zetten",
    pocket: "In de BTW-pot",
    missing: "Nog opzij te zetten",
    covered: "Gedekt",
    surplus: "Over na betalen",
    due: "Uiterlijk",
    paid: "Betaald",
    ownMoney: "Waarvan eigen geld",
    sentenceMissing: (amount: string, date: string) => `Zet nog ${amount} opzij vóór ${date}.`,
    sentenceCovered: (date: string) => `De pot dekt het. Betaal uiterlijk ${date}.`,
    sentencePaid: (date: string) => `Betaald op ${date}.`,
    sentenceMissingSoFar: (amount: string, until: string, due: string) =>
      `Zet nog ${amount} opzij voor wat er tot nu toe binnen is. Geld dat tot en met ${until} binnenkomt telt nog mee; betaal uiterlijk ${due}.`,
    sentenceCoveredSoFar: (until: string, due: string) =>
      `De pot dekt wat er tot nu toe binnen is. Geld dat tot en met ${until} binnenkomt telt nog mee; betaal uiterlijk ${due}.`,
    pocketOfSoFar: (pocket: string, owed: string) => `${pocket} van ${owed} tot nu toe`,
    paidAmount: (amount: string) => `${amount} betaald`,
    fromSavings: "Waarvan in je spaargeld",
    settings: {
      title: "BTW",
      lead: "arnaq houdt de BTW op je facturen apart, zodat het nooit lijkt op geld dat je kunt uitgeven.",
      how: "Hoe de BTW wordt berekend",
      clientsHow: "Hoe betalingen worden herkend",
      potShort: "Je spaargeld telt eerst mee voor de BTW",
      clientSummary: (lag: 0 | 1 | 2, rate: 21 | 0): string =>
        `${rate}% BTW · ${lag === 0 ? "betaalt in dezelfde maand" : lag === 1 ? "betaalt ongeveer een maand later" : "betaalt ongeveer twee maanden later"}`,
      intro:
        "arnaq zet de BTW opzij die in wat je klanten je betalen zit (de betaling is inclusief BTW), en telt een overboeking naar sparen als BTW-geld wanneer het BTW-woord in de naam staat. Dat geld is verschuldigd, dus het telt niet mee in je spaargeld of vermogen.",
      clientsTitle: "Klanten die je facturen betalen",
      clientsIntro:
        "Een betaling telt voor de klant wiens naam erop staat. Staan er twee klanten op, dan telt de langste naam.",
      noClients: "Nog geen klanten, dus arnaq zet geen BTW opzij.",
      addClient: "Klant toevoegen",
      editClient: "Wijzigen",
      editClientLabel: (name: string) => `${name} wijzigen`,
      removeClient: "Verwijderen",
      removeClientLabel: (name: string) => `${name} verwijderen`,
      confirmRemoveClient: "Klant verwijderen",
      removeQuestion: (name: string) =>
        `${name} verwijderen? De betalingen tellen dan niet meer mee voor de BTW.`,
      clientAdded: "Klant toegevoegd",
      clientSaved: "Klant opgeslagen",
      clientRemoved: "Klant verwijderd",
      clientLimit: (max: number) => `Je hebt ${max} klanten, het maximum dat arnaq bijhoudt.`,
      nameLabel: "Naam op je afschrift",
      nameHint: "Zoals die op je bankafschrift staat, bijvoorbeeld Featurn.",
      lagLabel: "Wanneer deze klant een factuur betaalt",
      lagOption: (lag: 0 | 1 | 2) =>
        lag === 0
          ? "In dezelfde maand"
          : lag === 1
            ? "Ongeveer een maand later"
            : "Ongeveer twee maanden later",
      lagSummary: (lag: 0 | 1 | 2) =>
        lag === 0
          ? "Betaalt in de maand van de factuur"
          : lag === 1
            ? "Betaalt ongeveer een maand na de factuur"
            : "Betaalt ongeveer twee maanden na de factuur",
      lagHint: (lag: 0 | 1 | 2) =>
        lag === 0
          ? "Geld dat in oktober tot en met december binnenkomt telt voor het vierde kwartaal."
          : lag === 1
            ? "Geld dat in november tot en met januari binnenkomt telt voor het vierde kwartaal."
            : "Geld dat in december tot en met februari binnenkomt telt voor het vierde kwartaal.",
      rateLabel: "BTW op de facturen van deze klant",
      rateOption: (rate: 21 | 0) => (rate === 21 ? "21% BTW" : "0%: geen BTW gerekend"),
      rateSummary: (rate: 21 | 0) =>
        rate === 21
          ? "21% BTW"
          : "0%: geen BTW gerekend, bijvoorbeeld een zakelijke klant in een ander EU-land",
      rateHint: (rate: 21 | 0) =>
        rate === 21
          ? "Het gewone tarief: van elke 121 euro die deze klant betaalt is 21 BTW."
          : "0%: geen BTW gerekend, bijvoorbeeld een zakelijke klant in een ander EU-land. Hun betalingen tellen niet mee voor de BTW.",
      saveClient: "Klant opslaan",
      settingsTitle: "BTW-geld",
      pocketLabel: "Woord dat BTW-geld aanwijst",
      pocketHint:
        "Zet het in de naam van de overboeking naar sparen, bijvoorbeeld Naar BTW. Laat leeg voor BTW.",
      potLabel: "Mijn BTW-pot zit in mijn spaargeld",
      potHint:
        "Mijn BTW-geld is een pot in mijn spaarrekening. arnaq telt mijn spaargeld eerst voor de BTW, zodat je ziet dat die gedekt is.",
      save: "Opslaan",
      saved: "BTW-instellingen opgeslagen",
    },
  },
  incomeTax: {
    title: (year: number) => `Inkomstenbelasting ${year}`,
    aside: "apart gehouden van wat klanten betalen",
    soFarOf: (soFar: string, expected: string, year: number) =>
      `Tot nu toe opzij gezet ${soFar} van ${expected} verwacht voor ${year}`,
    bill: (amount: string, year: number) => `Aanslag over ${year}: ${amount}`,
    sentenceMissing: (amount: string) => `Zet nog ${amount} opzij om bij te blijven.`,
    sentenceCovered: "De pot dekt wat je tot nu toe verschuldigd bent.",
    sentenceMissingSoFar: (amount: string, until: string) =>
      `Zet nog ${amount} opzij voor wat er tot nu toe binnen is. Geld dat tot en met ${until} binnenkomt telt nog mee.`,
    sentenceCoveredSoFar: (until: string) =>
      `De pot dekt wat er tot nu toe binnen is. Geld dat tot en met ${until} binnenkomt telt nog mee.`,
    coveredOfSoFar: (covered: string, owed: string) => `${covered} van ${owed} tot nu toe`,
    expected: (year: number) => `Verwacht over heel ${year}`,
    sentenceBillMissing: (amount: string) => `Zet nog ${amount} opzij voor de aanslag.`,
    sentenceBillCovered: "De pot dekt de rest van de aanslag.",
    rate: (rate: string) => `${rate}% van wat klanten tot nu toe betaalden, zonder BTW`,
    pocket: "In de pot voor inkomstenbelasting",
    fromSavings: "Waarvan in je spaargeld",
    missing: "Nog opzij te zetten",
    paid: "Betaald aan de Belastingdienst",
    toPay: "Nog te betalen",
    paymentsTitle: "Betalingen aan de Belastingdienst",
    paymentsHint: (year: number) =>
      `Een betaling aan de Belastingdienst telt als BTW, tenzij je hem hier kiest als inkomstenbelasting over ${year}.`,
    noPayments: "Dit jaar geen betalingen aan de Belastingdienst.",
    pick: (year: number) => `Inkomstenbelasting ${year}`,
    pickLabel: (date: string, amount: string, year: number) =>
      `Tel ${amount} betaald op ${date} als inkomstenbelasting over ${year}`,
    unpick: "Geen inkomstenbelasting",
    unpickLabel: (date: string, amount: string) =>
      `${amount} betaald op ${date} is geen inkomstenbelasting`,
    pickedOther: (year: number) => `Inkomstenbelasting ${year}`,
    picked: "Geteld als inkomstenbelasting",
    unpicked: "Telt niet meer als inkomstenbelasting",
    settings: {
      title: "Inkomstenbelasting",
      lead: "arnaq houdt een deel van je klantinkomsten apart voor de aanslag, tegen het percentage dat je invult.",
      how: "Hoe inkomstenbelasting apart wordt gezet",
      moneyHow: "Hoe het belastinggeld wordt herkend",
      potShort: "Telt mee na de BTW",
      yearSummary: (rate: string, known: string | null) =>
        known === null
          ? `${rate}% van klantinkomsten zonder BTW · schatting`
          : `${rate}% van klantinkomsten zonder BTW · aanslag ${known}`,
      intro:
        "arnaq rekent zelf geen belasting uit. Typ per belastingjaar het percentage dat je adviseur je geeft, en later het bedrag van de aanslag. arnaq past het percentage toe op wat je BTW-klanten je betalen, zonder de BTW, en houdt dat apart zoals de BTW, zodat het nooit lijkt op geld om uit te geven.",
      rule: "Een betaling aan de Belastingdienst telt als BTW, tenzij je hem op de jaarkaart bij Vooruit kiest als inkomstenbelasting. Een bankafschrift zegt niet voor welke belasting een betaling is, dus arnaq gokt nooit.",
      yearsTitle: "Belastingjaren",
      noYears: "Nog geen belastingjaren, dus arnaq houdt geen inkomstenbelasting apart.",
      addYear: "Belastingjaar toevoegen",
      editYear: "Wijzigen",
      editYearLabel: (year: number) => `${year} wijzigen`,
      removeYear: "Verwijderen",
      removeYearLabel: (year: number) => `${year} verwijderen`,
      confirmRemoveYear: "Belastingjaar verwijderen",
      removeQuestion: (year: number) =>
        `${year} verwijderen? arnaq houdt er dan geen inkomstenbelasting meer voor apart.`,
      yearAdded: "Belastingjaar toegevoegd",
      yearSaved: "Belastingjaar opgeslagen",
      yearRemoved: "Belastingjaar verwijderd",
      yearLimit: (max: number) => `Je hebt ${max} belastingjaren, het maximum dat arnaq bewaart.`,
      yearLabel: "Belastingjaar",
      rateLabel: "Percentage",
      rateHint:
        "Het percentage dat je adviseur je geeft, bijvoorbeeld 4,9. arnaq stelt er zelf geen voor.",
      badRate: "Typ het percentage als getal, bijvoorbeeld 4,9.",
      knownLabel: "Bedrag van de aanslag (niet verplicht)",
      knownHint: "Typ het bedrag zodra de aanslag binnen is: dat vervangt de schatting.",
      badAmount: "Typ het bedrag als getal, bijvoorbeeld 840.",
      rateSummary: (rate: string) => `${rate}% van wat klanten betalen, zonder BTW`,
      knownSummary: (amount: string) => `Aanslag: ${amount}`,
      estimateSummary: "Nog geen aanslag: een schatting",
      saveYear: "Belastingjaar opslaan",
      settingsTitle: "Geld voor inkomstenbelasting",
      onLabel: "Inkomstenbelasting apart houden",
      onHint:
        "Uit: geen bedragen per maand en geen jaarkaarten. Je belastingjaren blijven bewaard.",
      pocketLabel: "Woord dat geld voor inkomstenbelasting aanwijst",
      pocketHint:
        "Zet het in de naam van de overboeking naar sparen, bijvoorbeeld Naar Inkomstenbelasting. Laat leeg voor Inkomstenbelasting.",
      potLabel: "Mijn pot voor inkomstenbelasting zit in mijn spaargeld",
      potHint:
        "Mijn geld voor inkomstenbelasting is een pot in mijn spaarrekening. arnaq telt mijn spaargeld eerst voor de BTW, daarna voor de inkomstenbelasting.",
      save: "Opslaan",
      saved: "Instellingen voor inkomstenbelasting opgeslagen",
    },
  },
  overview: {
    title: "vandaag",
    amountUpdate: "Bijwerken",
    amountOnce: "Alleen nu",
    amountUpdated: "Vast bedrag bijgewerkt",
    emptyTitle: (month: string) => `Nog niets in ${month}`,
    emptyBody:
      "Upload een afschrift van je bank om te zien hoe deze maand ervoor staat. Je kunt daarna een budget instellen.",
    ringIncomeUsed: (pct: number) => `${pct}% van wat binnenkwam is uitgegeven of gepland`,
    ringNoBudget: "Geen budget ingesteld",
    ringUsed: (pct: number) => `${pct}% van het budget gebruikt of gepland`,
    captionSpent: "uitgegeven",
    captionOver: "over je budget",
    captionFree: "nog vrij",
    captionOverIncome: "meer dan er binnenkwam",
    captionFreeIncome: "over van wat binnenkwam",
    noTotalBudget:
      "Er is geen totaalbudget ingesteld, dus de ring vergelijkt met wat deze maand binnenkwam.",
    setTotalBudget: "Stel een totaalbudget in",
    setBudget: "Budget instellen",
    noExpenses: "Geen uitgaven in deze maand.",
    subDue: (date: string) => `komt ${date}`,
    subOf: (budget: string) => `van ${budget}`,
    subOver: (amount: string) => `${amount} te veel`,
    whereTitle: "Waar het heen ging",
    /** `planned` is null when nothing is still to pay. */
    whereTotal: (spent: string, planned: string | null, budget: string) =>
      planned === null
        ? `${spent} van ${budget}`
        : `${spent} + ${planned} te betalen van ${budget}`,
    tagFixed: "vast",
    allCategories: (n: number) => `Alle ${n} categorieën`,
    savingsRow: {
      name: "Sparen",
      savedTotal: (saved: string) => `${saved} in totaal gespaard`,
      goalOf: (saved: string, goal: string) => `${saved} van doel ${goal}`,
      // `base` is null als het doel een eigen kaart ernaast heeft: dan staat het er niet twee keer.
      sub: (kind: "put" | "taken" | "none", base: string | null) =>
        kind === "put"
          ? `deze maand erbij${base ? ` · ${base}` : ""}`
          : kind === "taken"
            ? `deze maand eruit gehaald${base ? ` · ${base}` : ""}`
            : (base ?? "deze maand niets erbij"),
    },
    paceTitle: "Tempo van de maand",
    paceAside: "alleen dagelijkse uitgaven",
    paceBridge: (fixed: string) => `Betaalde vaste lasten (${fixed}) tellen hier niet mee.`,
    paceOf: (budget: string) => `van ${budget}`,
    paceAhead: (amount: string) => `${amount} onder het tempo`,
    paceBehind: (amount: string) => `${amount} boven het tempo`,
    paceSchedule: (amount: string) => `schema ${amount}`,
    paceBars: (threshold: string) => `elke staaf is een dag, getal = dag boven ${threshold}`,
    paceSummary: (n: number, threshold: string) =>
      n === 0
        ? `Tot nu toe geen dag boven ${threshold}.`
        : `${n} ${n === 1 ? "dag" : "dagen"} boven ${threshold}.`,
    incomeTitle: "Inkomsten",
    incomeAside: (amount: string) => `${amount} binnen`,
    incomeReceived: (date: string) => `binnen ${date}`,
    incomeExpected: (date: string) => `verwacht ${date}`,
    incomeMissing: "niet gezien",
    upcomingTitle: "Binnenkort",
    upcomingAll: "Alles",
    footnote: (n: number) =>
      `Gebaseerd op ${n} ${n === 1 ? "transactie" : "transacties"} deze maand. Overboekingen tussen je eigen rekeningen en regels in een andere munt zijn niet meegeteld. Vaste lasten die nog moeten komen staan al van het vrije bedrag af.`,
  },
  forecast: {
    title: "vooruit",
    subEmpty: "Hoe het er de komende maanden uitziet",
    subRange: (n: number) => `De komende ${n} maanden`,
    emptyTitle: "Nog niets te voorspellen",
    emptyBody:
      "Upload minstens een maand en voeg je vaste posten toe. Daarna zie je hier hoe je geld zich ontwikkelt.",
    ring: (a: number, b: number) => `${a} van ${b} maanden eindigen in de plus`,
    caption: (label: string) => `meer geld eind ${label}`,
    captionLess: (label: string) => `minder geld eind ${label}`,
    own: {
      label: "Dagelijkse uitgaven per maand (€)",
      placeholder: "1500",
      save: "Opslaan",
      saved: "Opgeslagen",
      errAmount: "Vul een bedrag in, bijvoorbeeld 1500 of 1500,50.",
    },
    basedOn: "Gebaseerd op:",
    basisLabel: "Waar de komende maanden op gebaseerd zijn",
    basis: { averages: "Gemiddelden", budget: "Budget", own: "Eigen bedrag" },
    byMonth: (amount: string, month: string) => `${amount} in ${month}`,
    dipPill: (n: number) => (n === 1 ? "1 maand onder €0" : `${n} maanden onder €0`),
    growthPill: (amount: string, months: number) => `${amount} in ${months} maanden`,
    captionWorth: (label: string) => `vermogen in ${label}`,
    progressWorth: "Vermogen over tijd",
    needIncomeTitle: "Voeg je inkomen toe om te zien waar je naartoe gaat",
    needIncomeBody:
      "Zonder je vaste inkomsten en vaste lasten zou de prognose alleen uitgaven aftrekken, en dat is geen echte prognose. Accepteer je inkomen en vaste lasten bij Vast en de lijn verschijnt.",
    captionSpend: (label: string) => `uitgaven tot en met ${label}`,
    addIncome: "Voeg je inkomen toe",
    progress: "Verloop",
    horizon: "Aantal maanden vooruit",
    note: "Let op:",
    editPlan: "Plan bewerken",
  },
  plan: {
    title: "plan bewerken",
    sub: (n: number) => `Deze maand en de ${n} maanden erna`,
    back: "Terug naar vooruit",
    horizon: "Maanden vooruit",
    tableCaption: "Het plan: verwachte bedragen per maand",
    rowHeader: "Rij",
    thisMonth: "deze maand",
    monthGroup: "Maand",
    sections: { income: "Inkomen", fixed: "Vaste lasten", variable: "Dagelijkse uitgaven" },
    rows: {
      btw: "BTW opzij",
      other: "Alles overig",
      uncategorised: "Zonder categorie",
      incomeOther: "Overig inkomen",
    },
    footer: {
      income: "Verwacht inkomen",
      expenses: "Verwachte uitgaven",
      growth: "Groei",
      incomeShort: "Inkomen",
      expensesShort: "Uitgaven",
      netWorth: "Vermogen daarna",
    },
    state: {
      suggestion: "suggestie",
      typed: "door jou ingevuld",
      planned: "geplande wijziging",
      fixed: "van de pagina Vast",
      computed: "berekend",
      locked: "al gebeurd",
      none: "niets gepland",
    },
    cell: (name: string, month: string, amount: string, state: string) =>
      `${name}, ${month}, ${amount}, ${state}`,
    legend: {
      suggestion: "suggestie",
      typed: "door jou ingevuld",
      computed: "volgt andere bedragen",
      planned: "geplande wijziging van een vaste post of inkomen",
    },
    showAll: (n: number) => `Toon alle ${n} categorieën`,
    showFewer: "Toon minder categorieën",
    totals: {
      income: "Totaal inkomen",
      fixed: "Totaal vaste lasten",
      variable: "Totaal dagelijks",
    },
    add: {
      income: "Inkomen toevoegen",
      cost: "Vaste last toevoegen",
      incomeTitle: "Inkomen toevoegen",
      costTitle: "Vaste last toevoegen",
      name: "Naam",
      incomePlaceholder: "Bijvoorbeeld je klant",
      costPlaceholder: "Bijvoorbeeld Sportschool",
      amount: "Bedrag in euro's per maand",
      day: "Dag van de maand",
      from: "Vanaf",
      fromHint: "De maanden daarvoor blijven leeg.",
      until: "Tot",
      noEnd: "Geen einde",
      errName: "Geef het een naam.",
      errAmount: "Vul een bedrag boven nul in, bijvoorbeeld 250 of 250,50.",
      errDay: "De dag moet tussen 1 en 31 liggen.",
      save: "Toevoegen",
      saving: "Toevoegen…",
      created: (name: string) => `${name} toegevoegd`,
    },
    emptyTitle: "Nog niets te plannen",
    emptyBody:
      "Upload een maand en voeg je vaste posten toe. Dan verschijnt hier elke rij van je plan.",
    editor: {
      title: (name: string, month: string) => `${name} · ${month}`,
      amountLabel: "Bedrag in euro's",
      scopeLabel: "Hoe ver gaat het?",
      scopeMonth: "Alleen deze maand",
      scopeAfter: "Vanaf deze maand",
      save: "Opslaan",
      saving: "Opslaan…",
      resetSuggestion: (amount: string) => `Terug naar de suggestie ${amount}`,
      resetFixed: (amount: string) => `Terug naar de pagina Vast, ${amount}`,
      redundant:
        "Hetzelfde als nu bij Vast. Zet het terug, dan volgt deze maand weer de pagina Vast.",
      errAmount: "Vul een bedrag in, bijvoorbeeld 250 of 250,50.",
      saved: "Opgeslagen",
      savedAfter: "Opgeslagen, ook voor de maanden erna",
      resetDone: "Terug naar de suggestie",
    },
    why: {
      average: (amount: string, first: string, last: string) =>
        first === last
          ? `Suggestie ${amount}: je gemiddelde over ${first}.`
          : `Suggestie ${amount}: je gemiddelde over ${first} tot ${last}.`,
      own: (amount: string) =>
        `Suggestie ${amount}: het bedrag dat je voor dagelijkse uitgaven koos.`,
      budget: (amount: string, month: string) => `Suggestie ${amount}: je budget voor ${month}.`,
      carried: (amount: string, month: string) =>
        `Suggestie ${amount}: doorgetrokken uit je budget voor ${month}.`,
      fixed: (amount: string) => `Suggestie ${amount}: van de pagina Vast.`,
    },
  },
  chart: {
    aria: "Verloop van je geld per maand",
    month: (name: string, total: string, net: string) =>
      `${name}: ${total} totaal, ${net} deze maand`,
    kind: {
      actual: "Werkelijk",
      "no-data": "Geen upload",
      mixed: "Lopende maand: werkelijk tot nu toe plus verwacht",
      forecast: "Voorspelling",
    },
    kindShort: {
      actual: "werkelijk",
      "no-data": "geen upload",
      mixed: "deels",
      forecast: "prognose",
    },
    viewTotal: "Totaal",
    viewBalance: "Vermogen",
    viewMonthly: "Per maand",
    viewLabel: "Weergave van de grafiek",
    allMonths: "Alle maanden",
    inOut: (income: string, expenses: string) => `in ${income} · uit ${expenses}`,
    legendActual: "werkelijk",
    legendForecast: "voorspeld",
    income: "Inkomen",
    expenses: "Uitgaven",
    expectedIncome: "Verwacht inkomen",
    expectedExpenses: "Verwachte uitgaven",
    growth: "Groei",
    lowest: (amount: string, day: string) =>
      `Laagste punt ${amount} op ${day}, je spaargeld meegeteld.`,
    lowShort: (amount: string) => `laag ${amount}`,
    table: { caption: "Prognose per maand", month: "Maand", total: "Totaal", growth: "Groei" },
    parts: {
      total: "Totaal",
      incomeCount: (n: number) => `${n} ${n === 1 ? "bron" : "bronnen"}`,
      expenseCount: (n: number) => `${n} ${n === 1 ? "onderdeel" : "onderdelen"}`,
      noIncome: "Voor deze maand is geen inkomen bekend.",
      noExpenses: "Voor deze maand zijn geen uitgaven bekend.",
    },
  },
  fixed: {
    title: "vast",
    emptyTitle: "Nog geen vaste posten",
    emptyBody:
      "Voeg ze hieronder toe, of accepteer een suggestie zodra er genoeg maanden zijn geüpload.",
    expenses: "Uitgaven",
    income: "Inkomen",
    hero: {
      ringLabel: (income: string, fixed: string, leftOver: string) =>
        `Vaste lasten ${fixed} van ${income} inkomen, ${leftOver} over`,
      ringLabelShort: (income: string, fixed: string, short: string) =>
        `Vaste lasten ${fixed} zijn meer dan het inkomen van ${income}, ${short} tekort`,
      ringLabelNoIncome: (fixed: string) =>
        `Vaste lasten ${fixed}, geen inkomen bekend voor deze maand`,
      leftOver: "over",
      short: "tekort",
      fixedCaption: "vast",
      other: "Overig",
      sentence: {
        normal: (income: string, fixed: string): Sentence => [
          em(income),
          plain(" binnen, "),
          em(fixed),
          plain(" vast, de rest is van jou"),
        ],
        short: (income: string, fixed: string, short: string): Sentence => [
          em(income),
          plain(" binnen, maar "),
          em(fixed),
          plain(" staat vast: "),
          em(short),
          plain(" tekort"),
        ],
        noIncome: (fixed: string): Sentence => [
          plain("Geen inkomen bekend voor deze maand. Je vaste lasten zijn samen "),
          em(fixed),
          plain("."),
        ],
        noFixed: (income: string): Sentence => [
          em(income),
          plain(" binnen, en nog geen vaste lasten"),
        ],
      },
    },
    row: {
      progressExpenses: (total: string, done: number, count: number) =>
        `${total} · ${done} van ${count} betaald`,
      progressIncome: (total: string, done: number, count: number) =>
        `${total} · ${done} van ${count} binnen`,
      chip: {
        paid: (date: string) => `betaald ${date}`,
        received: (date: string) => `ontvangen ${date}`,
        late: (days: number) => `te laat +${days}d`,
        due: (date: string) => `komt ${date}`,
        missed: (date: string) => `gemist, verwacht ${date}`,
        off: "niet deze maand",
      },
      missedEarlier: (date: string) => `gemist ${date}`,
      missedNote:
        "Geen betaling gevonden. Betaald met een ander bedrag of onder een andere naam? Kijk bij je transacties, of pauzeer of verwijder deze post.",
      history: {
        label: (name: string) => `${name}: de laatste 6 maanden`,
        status: {
          paid: (amount: string) => `betaald ${amount}`,
          late: (amount: string, days: number) =>
            `betaald ${amount}, ${days} ${days === 1 ? "dag" : "dagen"} te laat`,
          missed: (amount: string) => `gemist, ${amount} werd verwacht`,
          expected: (amount: string) => `verwacht ${amount}`,
          none: "niets gepland",
        },
        cell: (item: string, month: string, status: string) => `${item}, ${month}: ${status}`,
        open: (item: string, month: string, status: string) =>
          `${item}, ${month}: ${status}. Open de transacties`,
      },
    },
    suggestionsCosts: "Voorgestelde kosten",
    suggestionsIncome: "Voorgesteld inkomen",
    suggestionsAside: (n: number) => `${n} ${n === 1 ? "suggestie" : "suggesties"}`,
    suggestionsCard: { review: "Bekijken", hide: "Verbergen" },
    suggestion: {
      months: (n: number, day: number) => `${n} maanden achter elkaar, rond de ${day}e`,
      add: "Toevoegen",
      dismiss: "Niet meer tonen",
    },
    item: {
      paused: "gepauzeerd",
      meta: (day: number, frequency: string) => `dag ${day}, ${frequency}`,
      pause: "Pauzeren",
      resume: "Hervatten",
      remove: "Verwijderen",
      confirmRemove: "Ja, verwijderen",
      endsOn: (date: string) => `Telt tot ${date}. Daarna wordt hij niet meer gepland.`,
      noEnd: "Geen einddatum: hij wordt voor elke komende maand gepland.",
      endLabel: "Laatste dag dat hij telt",
      saveEnd: "Einddatum instellen",
      clearEnd: "Geen einddatum",
    },
    done: {
      endSet: "Einddatum opgeslagen",
      endCleared: "Einddatum verwijderd",
      added: "Toegevoegd aan je vaste posten",
      dismissed: "Wordt niet meer voorgesteld",
      created: "Vaste post toegevoegd",
      paused: "Gepauzeerd",
      resumed: "Hervat",
      removed: "Verwijderd",
    },
    freq: { monthly: "per maand", quarterly: "per kwartaal", yearly: "per jaar" },
    flow: {
      title: "De maand op volgorde",
      lowest: (amount: string, day: string) =>
        `Laagste punt ${amount} op ${day}, alleen met je betaalrekeningen en de vaste posten.`,
      neverBelow: (amount: string) =>
        `Je betaalrekeningen komen deze maand niet onder ${amount}, alleen met de vaste posten.`,
      fromZero: "Er is nog geen saldo bekend, dus het begint bij nul.",
      after: "saldo erna",
    },
    form: {
      open: "Vaste post toevoegen",
      kind: "Soort",
      expense: "Uitgave",
      income: "Inkomen",
      name: "Naam",
      namePlaceholder: "Bijvoorbeeld Netflix",
      amount: "Bedrag (€)",
      amountPlaceholder: "12,50",
      day: "Dag van de maand",
      frequency: "Hoe vaak",
      monthly: "Per maand",
      quarterly: "Per kwartaal",
      yearly: "Per jaar",
      category: "Categorie",
      none: "Geen",
      counterparty: "Naam op je afschrift",
      counterpartyHint: "Waaraan we de betaling herkennen. Leeg laten gebruikt de naam hierboven.",
      pick: "Begin met een transactie",
      pickHint:
        "Kies een van je transacties en de rest wordt ingevuld. Of sla dit over en vul het hieronder zelf in.",
      pickSearch: "Zoek in je transacties",
      pickNone: "Geen transacties gevonden",
      pickedFrom: (name: string) => `Ingevuld vanuit ${name}`,
      pickClear: "Kies een andere",
      pickTimes: (n: number) => `${n}×`,
      from: "Vanaf",
      save: "Opslaan",
      errAmount: "Vul een bedrag in, bijvoorbeeld 12,50.",
      errName: "Geef de vaste post een naam.",
    },
  },
  upload: {
    title: "toevoegen",
    sub: "Een afschrift per bank, per periode",
    ring: (sorted: number, total: number) => `${sorted} van ${total} transacties gesorteerd`,
    done: "Klaar",
    captionNone: "nog niets geüpload",
    captionDone: "alles gesorteerd",
    captionLeft: "nog te sorteren",
    sentenceNone: (): Sentence => [plain("Upload je eerste afschrift om te beginnen.")],
    sentenceDone: (): Sentence => [
      plain("Alles staat in een categorie. Upload de volgende maand zodra je die hebt."),
    ],
    sentenceLeft: (): Sentence => [
      plain("Kies bij elke transactie een categorie; arnaq onthoudt je keuze."),
    ],
    sectionUpload: "Bestand uploaden",
    sectionSort: "Te sorteren",
    sortAside: (n: number) => `${n} open`,
    sortAgain: "Opnieuw sorteren",
    sortMore: (shown: number) => `De ${shown} nieuwste staan hier; de rest komt erna.`,
    sectionPrevious: "Eerder geüpload",
    newCount: (n: number) => `${n} nieuw`,
    period: (from: string, to: string) => `${from} t/m ${to}`,
    panel: {
      pick: "Kies het afschrift van je bank",
      hint: "Sleep het bestand hierheen of kies het. CSV of TXT van Rabobank, Revolut, ABN AMRO, ING of Knab, of een Rabobank-afschrift (PDF), wordt herkend; dubbele regels worden overgeslagen.",
      ready: (kb: number) => `${kb} kB, klaar om te uploaden`,
      other: "Ander bestand",
      choose: "Bestand kiezen",
      options: "Opties",
      account: "Rekening",
      accountHint: "Automatisch herkend als je niets kiest.",
      automatic: "Automatisch",
      month: "Maand",
      monthHint: "Standaard de maand uit het bestand.",
      submit: "Uploaden",
      busy: "Bezig met uploaden…",
      errType: "Kies een CSV- of PDF-bestand.",
      errSize: "Dit bestand is te groot (maximaal 4 MB).",
      errNone: "Kies eerst een bestand.",
      errFailed: (status: number) => `Uploaden mislukt (${status}).`,
      processed: (bank: string, period: string) => `${bank}, ${period} verwerkt`,
      doneTitle: "Afschrift toegevoegd",
      upToDateTitle: "Al helemaal bij",
      sortedLine: (sorted: number, open: number) =>
        open === 0
          ? `${sorted} automatisch gesorteerd. Alles is gesorteerd.`
          : `${sorted} automatisch gesorteerd. Bij ${open} heb je nog je hulp nodig.`,
      nothingNew: (known: number) =>
        `Alle ${known} transacties stonden er al in. Er is niets dubbel toegevoegd.`,
      savingsCheck: {
        match: (actual: string, _expected: string, _diff: string, day: string) =>
          `Spaarcheck: ${actual} op ${day}, precies wat arnaq verwachtte.`,
        interest: (actual: string, expected: string, diff: string, day: string) =>
          `Spaarcheck: ${actual} op ${day}. arnaq verwachtte ${expected}; die ${diff} extra is waarschijnlijk rente.`,
        off: (actual: string, expected: string, diff: string, day: string) =>
          `Spaarcheck: je afschrift zegt ${actual} op ${day}, arnaq verwachtte ${expected} (${diff} verschil). Een overboeking van of naar sparen ontbreekt misschien of staat onder een andere categorie.`,
      },
      latestNote: (day: string) =>
        `De nieuwste transactie is van ${day}. Upload een nieuwer afschrift als je er een hebt.`,
      sortCta: (n: number) => `Sorteer de ${n}`,
      seeToday: "Naar vandaag",
      statNew: "Nieuw",
      statKnown: "Al bekend",
      statSkipped: "Overgeslagen",
      matched: (n: number) => `${n} vaste posten gekoppeld.`,
      skippedLine: (line: number, reason: string) => `Regel ${line} overgeslagen: ${reason}`,
      skippedMore: (n: number) => `… en ${n} meer`,
    },
    toast: {
      sorted: "Gesorteerd",
      sortedAgain: (n: number) => `Nog ${n} gesorteerd`,
      nothingMore: "arnaq kan zelf niets meer sorteren",
      changed: "Categorie aangepast",
      undone: "Terug in de lijst om te sorteren",
      confirmed: "Alles bevestigd",
    },
    review: {
      remember: "Onthoud mijn keuze voor dezelfde winkel",
      category: (name: string) => `Categorie voor ${name}`,
      transaction: "transactie",
      choose: "Kies een categorie…",
      expenses: "Uitgaven",
      income: "Inkomen",
      inCurrency: (currency: string) => `in ${currency}`,
      probably: (name: string) => `Waarschijnlijk ${name}?`,
      yes: "Ja",
      other: "Andere…",
      pickTitle: (name: string) => `Categorie voor ${name}`,
      search: "Zoek een categorie",
      close: "Sluiten",
      noMatch: "Geen categorie gevonden.",
      ownAccountsHint: "Telt niet mee als inkomen of uitgave",
      savingsHint: "Telt als sparen, niet als inkomen of uitgave",
      current: "Huidig",
    },
    transfers: {
      title: "Overboekingen en sparen",
      aside: (n: number) => `${n} ${n === 1 ? "regel" : "regels"}`,
      intro:
        "Deze tellen niet mee als inkomen of uitgave. Klopt er een niet, verander dan de categorie: het is toch een betaling.",
      found: "Automatisch gevonden",
      chosen: "Door jou gekozen",
      change: "Wijzigen",
      changeFor: (name: string) => `Wijzig de categorie van ${name}`,
      more: (shown: number) => `De ${shown} nieuwste staan hier.`,
    },
    auto: {
      title: "Automatisch gesorteerd",
      aside: (n: number) => `${n} om te checken`,
      intro:
        "arnaq heeft deze gesorteerd. Check ze: een correctie wordt onthouden voor dezelfde winkel.",
      label: "Automatisch",
      undo: "Ongedaan maken",
      undoFor: (name: string) => `Maak de categorie van ${name} ongedaan`,
      allCorrect: "Alles klopt",
      showAll: (n: number) => `Toon alle ${n}`,
      more: (shown: number) => `De ${shown} nieuwste staan hier.`,
      alsoChanged: (n: number) =>
        n === 1
          ? "Ook 1 andere transactie van deze winkel aangepast."
          : `Ook ${n} andere transacties van deze winkel aangepast.`,
    },
  },
  budget: {
    title: "Budget",
    intro:
      "Stel per categorie in hoeveel je maximaal wilt uitgeven. Een bedrag wordt bewaard zodra je het veld verlaat. Je vaste lasten tellen hier gewoon in mee.",
    total: "Totaal budget voor de maand",
    totalPlaceholder: "Leeg: som van de categorieën",
    copy: (month: string) => `Kopieer ${month}`,
    saved: "bewaard",
    errAmount: "Vul een bedrag in, bijvoorbeeld 250 of 12,50.",
    savings: {
      title: "Spaardoel",
      saved: "tot nu toe gespaard",
      goal: "doel",
      progress: (pct: number, left: string) =>
        `${pct}% bereikt · nog ${left} · één totaal, geen potjes`,
      reached: "Doel bereikt",
      none: "Stel een doel in om je voortgang te zien. Eén totaal, geen potjes.",
    },
    copied: (n: number) => `${n} ${n === 1 ? "budget" : "budgetten"} gekopieerd`,
    copyNothing: "Niets te kopiëren uit die maand",
    fixedPart: (amount: string) => `${amount} vast`,
    extraPlaceholder: "budget",
    forCategory: (name: string) => `Budget voor ${name} in euro`,
  },
  settings: {
    title: "Instellingen",
    sub: "Je gegevens en je regels",
    back: "Instellingen",
    groups: { money: "Geld", data: "Je banken en gegevens", app: "App" },
    rows: {
      account: "Account en wachtwoord",
      savings: "Spaardoel",
      banks: "Bankkoppelingen",
      categories: "Categorieën en regels",
      backup: "Back-up en terugzetten",
      erase: "Verwijder al mijn gegevens",
    },
    values: {
      off: "Uit",
      noGoal: "Geen doel",
      goalOf: (saved: string, goal: string) => `${saved} van ${goal}`,
      clients: (n: number) => (n === 1 ? "1 klant" : `${n} klanten`),
      years: (n: number) => (n === 1 ? "1 belastingjaar" : `${n} belastingjaren`),
      linked: (n: number) => `${n} gekoppeld`,
      learned: (n: number) => `${n} geleerd`,
    },
    backupHow: "Wat zit er in een back-up",
    backupTitle: "Back-up en terugzetten",
    categoriesTitle: "Categorieën en regels",
    backup: "Back-up",
    backupBody:
      "Bewaar een kopie van alles wat arnaq van je weet. De back-up is één bestand dat je zelf bewaart; de lijst met transacties past in een spreadsheet.",
    backupFull: "Volledige back-up (JSON)",
    backupCsv: "Transacties (CSV)",
    appearance: "Taal en thema",
    savings: {
      title: "Spaardoel",
      lead: "Geld dat je naar sparen zet telt mee.",
      how: "Hoe sparen wordt geteld",
      toGo: (amount: string) => `nog ${amount}`,
      intro:
        "Geld dat je op sparen zet telt mee voor je doel, en geld dat je van je spaargeld haalt gaat eraf. Zet die regels op Sparen als je ze sorteert.",
      goalLabel: "Spaardoel (€)",
      goalHint: "Het totaal dat je gespaard wilt hebben. Laat leeg als je geen doel hebt.",
      goalPlaceholder: "5000",
      balanceLabel: "Spaargeld vandaag (€)",
      balanceHint:
        "Wat je bank-app nu voor je spaargeld toont, belastinggeld inbegrepen. Pas het aan zodra het niet meer klopt.",
      anchorNote: (amount: string, day: string) =>
        `Geteld vanaf ${amount} op ${day}, plus de spaarbewegingen sindsdien.`,
      potNote:
        "Je BTW-pot zit in je spaargeld (in te stellen onder BTW in Instellingen), dus je doel telt alleen het spaargeld dat na de BTW overblijft.",
      incomeTaxPotNote:
        "Je pot voor inkomstenbelasting zit in je spaargeld (in te stellen onder Inkomstenbelasting in Instellingen), dus je doel telt alleen het spaargeld dat daarna overblijft.",
      save: "Opslaan",
      saved: "Opgeslagen",
      errAmount: "Vul een bedrag in, bijvoorbeeld 1250 of 1250,50.",
    },
    rules: "Sorteerregels",
    rulesAside: (n: number) => `${n} regels`,
    smart: {
      title: "Slim sorteren",
      intro:
        "arnaq sorteert wat het herkent altijd zelf. Slim sorteren kan ook een taalmodel vragen naar winkels die het niet kent. Standaard uit.",
      off: "Uit",
      offHint: "Er verlaat niets arnaq.",
      claude: "arnaq AI",
      claudeHint: "Vraagt Claude (Anthropic) naar onbekende winkels.",
      chatgpt: "Je ChatGPT-abonnement",
      chatgptHint: "Komt later.",
      needsPlus: "Onderdeel van arnaq plus.",
      notAvailable: "Nog niet beschikbaar.",
      consentTitle: "Voordat je dit aanzet",
      consentSends:
        "Wat er wordt verstuurd: de naam van een winkel en een korte omschrijving waar cijfers, rekeningnummers en e-mailadressen uit zijn gehaald.",
      consentNever:
        "Wat nooit wordt verstuurd: bedragen, datums, rekeningnummers, je naam of betalingen van en naar personen.",
      consentWho:
        "Wie het ontvangt: Anthropic, het bedrijf achter Claude, buiten de EU. Je kunt dit altijd weer uitzetten.",
      consentAgree: "Ik begrijp het en ga akkoord",
      switchOn: "Zet aan",
      switchedOn: "Slim sorteren staat aan.",
      saved: "Opgeslagen.",
    },
    restore: {
      title: "Back-up terugzetten",
      body: "Vervangt alles in arnaq door de inhoud van een back-upbestand dat je met Volledige back-up hebt gemaakt. Wat je nu hebt wordt eerst verwijderd. Een back-up bevat geen bankkoppelingen: gekoppelde banken worden ontkoppeld, dus koppel ze daarna opnieuw.",
      choose: "Kies het back-upbestand",
      agree: "Ik begrijp dat mijn huidige gegevens worden vervangen",
      button: "Terugzetten",
      working: "Bezig met terugzetten…",
      done: "De back-up is teruggezet.",
      notBackup: "Dit is geen arnaq-back-up.",
    },
    erase: {
      title: "Verwijder mijn gegevens",
      body: "Verwijdert al je transacties, uploads, rekeningen, bankkoppelingen, categorieën, regels, budgetten en instellingen, en ontkoppelt je gekoppelde banken. Je login blijft bestaan; vraag om verwijdering als je die ook weg wilt. Dit kan niet ongedaan worden gemaakt: maak eerst een back-up.",
      prompt: "Typ verwijder om te bevestigen",
      word: "verwijder",
      button: "Verwijder al mijn gegevens",
      done: "Al je gegevens zijn verwijderd.",
    },
    advanced: "Geavanceerd",
    advancedHint: "Sorteerregels en de winkels die arnaq heeft geleerd. Je hebt deze zelden nodig.",
    learned: {
      title: "Geleerde winkels",
      aside: (n: number) => `${n} winkels`,
      none: 'Nog niets. Kies je een categorie en laat je "onthoud mijn keuze" aan staan, dan verschijnt de winkel hier.',
      forget: "Vergeet",
      forgotten: "Vergeten",
      forgetFor: (shop: string) => `Vergeet ${shop}`,
      meta: (category: string, way: "in" | "out" | null) =>
        way === null ? category : `${category}, ${way === "in" ? "geld erbij" : "geld eraf"}`,
    },
    unknownCategory: "Onbekend",
    rule: {
      ifContains: "Als de naam of omschrijving dit bevat",
      ifHint: "Hoofdletters maken niet uit, bijvoorbeeld: albert heijn",
      thenPut: "Zet het dan in",
      choose: "Kies een categorie…",
      add: "Regel toevoegen",
      remove: "Verwijder",
      removeRule: (pattern: string) => `Regel ${pattern} verwijderen`,
      none: "Nog geen regels.",
      errPattern: "Een zoektekst heeft minstens 2 tekens nodig.",
      errCategory: "Kies een categorie.",
      added: "Regel toegevoegd.",
      removed: "Regel verwijderd",
      addedSorted: (n: number) => `Regel toegevoegd; ${n} transacties zijn meteen gesorteerd.`,
    },
  },
  /** The first-run setup (/setup): shown once to a new account, right after sign-up. */
  setup: {
    label: "Instellen",
    back: "Terug",
    money: {
      sub: "Welkom",
      title: "voeg je geld toe",
      body: "arnaq leest alleen mee. Het verplaatst nooit geld.",
      upload: { title: "Afschrift uploaden", body: "Rabobank-pdf of een csv" },
      link: { title: "Koppel je bank", body: "Alleen lezen, je geeft toestemming bij je bank" },
      sample: { title: "Eerst rondkijken", body: "Voorbeeldgegevens, altijd te verwijderen" },
      skip: "Later geld toevoegen",
    },
    savings: {
      sub: "Je geld",
      title: "je spaargeld vandaag",
      body: "Wat zegt je bankapp?",
      label: "Spaarsaldo vandaag",
      hint: "arnaq houdt het bij aan de hand van je afschriften.",
      placeholder: "1.250,00",
      continue: "Verder",
      none: "Ik heb geen spaargeld",
      bankFailed: "Je bank koppelen is niet gelukt. Je kunt het opnieuw proberen bij Instellingen.",
    },
    invoices: {
      sub: "Je werk",
      title: "stuur je facturen?",
      body: "Dan houdt arnaq de BTW voor je apart.",
      yes: "Ja, ik werk voor mezelf",
      no: "Nee, loon of toeslag",
    },
    client: {
      sub: "Je werk",
      title: "wie betaalt jou?",
      body: "Voor betalingen met deze naam zet arnaq BTW opzij.",
      label: "Naam van een klant",
      hint: "Voeg later meer klanten toe bij Instellingen.",
      placeholder: "Acme",
      continue: "Verder",
      later: "Klanten later toevoegen",
    },
    done: {
      sub: "Klaar",
      title: "je bent er klaar voor",
      body: "Je kunt dit allemaal aanpassen bij Instellingen.",
      savings: "Spaargeld",
      noSavings: "Geen",
      btw: "BTW",
      btwOn: (client: string) => `Aan, ${client}`,
      btwNoClient: "Voeg een klant toe bij Instellingen",
      btwOff: "Uit",
      go: "Naar vandaag",
    },
  },
  welcome: {
    label: "Introductie",
    again: "Hoe werkt arnaq?",
    skip: "Overslaan",
    pager: (n: number) => `0${n} / 03`,
    screen: (n: number) => `Scherm ${n} van 3`,
    s1: {
      title: "volg het\nmoeiteloos.",
      body: "Upload een afschrift of koppel je eigen bank. arnaq leest alleen mee en verplaatst nooit geld.",
    },
    s2: {
      title: "zie wat er\nover is.",
      body: "Zie waar je geld naartoe gaat, stel budgetten in en houd de BTW apart als je voor jezelf werkt.",
    },
    s3: {
      title: "maak je\ndoelen waar.",
      body: "Stel een spaardoel in en zie het groeien met elk afschrift dat je toevoegt.",
    },
    of: (a: string, b: string) => `${a} van ${b}`,
    freeToSpend: "vrij te besteden",
    pace: "tempo van de maand",
    diningBudget: "budget uit eten",
    shoppingBudget: "budget winkelen",
    goal: "doel · reis naar japan",
    start: "Aan de slag",
    sample: "Kijk rond met voorbeeldgegevens",
    sampleHint:
      "Je maakt eerst een account. Daarna kun je het vullen met voorbeeldgegevens om rond te kijken.",
  },
  banking: {
    title: "Bankkoppelingen",
    intro:
      "Koppel je eigen bankrekeningen en arnaq haalt de transacties voor je op, zodat je geen bestanden hoeft te uploaden. Dat gaat via Enable Banking, een erkende dienst die bankrekeningen uitleest voor apps zoals arnaq.",
    promise:
      "arnaq leest alleen je transacties en saldi. Het kan nooit geld overmaken. Je bank vraagt je om toestemming, en die vervalt na ongeveer zes maanden; dan koppel je de bank opnieuw.",
    notConfigured:
      "Banken koppelen is op deze server niet ingesteld. Je kunt je afschriften nog steeds uploaden op het scherm Uploaden.",
    sandbox:
      "Banken koppelen staat uit: deze server heeft een test-applicatie (sandbox) van Enable Banking, die alleen verzonnen gegevens laat zien. Gebruik de sleutel van de productie-applicatie.",
    unreachable:
      "Enable Banking is nu niet bereikbaar, dus banken koppelen werkt even niet. Probeer het later opnieuw.",
    none: "Nog geen banken gekoppeld.",
    backupTip:
      "Tip: maak eerst een volledige back-up (Back-up, in Instellingen), zodat je terug kunt als de transacties van de bank niet zijn wat je verwacht.",
    psuNote:
      "Als je op Nu verversen drukt, worden je IP-adres en browser via Enable Banking aan je bank doorgegeven, zodat de bank weet dat jij het vraagt.",
    link: "Koppel een bank",
    chooseBank: "Kies je bank",
    loadingBanks: "De banken worden geladen…",
    noBanks: "Er is nu geen bank om te koppelen.",
    linkBankLabel: (bank: string) => `Koppel ${bank}`,
    opening: "Je bank wordt geopend…",
    refresh: "Nu verversen",
    pullHint: "Trek om je banken op te halen",
    pullRelease: "Laat los om op te halen",
    fetching: "Ophalen…",
    refreshing: "Bezig met verversen…",
    reconnect: "Opnieuw koppelen",
    reconnectLabel: (bank: string) => `Koppel ${bank} opnieuw`,
    disconnect: "Ontkoppelen",
    disconnectLabel: (bank: string) => `Ontkoppel ${bank}`,
    disconnectQuestion: (bank: string) =>
      `${bank} ontkoppelen? arnaq leest de bank dan niet meer en de toestemming vervalt. De transacties die al zijn opgehaald blijven staan.`,
    confirmDisconnect: "Bank ontkoppelen",
    disconnected: "De bank is ontkoppeld.",
    status: {
      active: "Actief",
      expired: "Toestemming verlopen",
      failed: "Niet gelukt",
      endsSoon: "Verloopt binnenkort",
    },
    daysLeft: (days: number) =>
      days === 0
        ? "De toestemming verloopt vandaag."
        : days === 1
          ? "De toestemming verloopt morgen."
          : `De toestemming verloopt over ${days} dagen.`,
    ended: "De toestemming is verlopen. Koppel opnieuw om transacties te blijven ophalen.",
    syncedOn: (account: string, day: string) => `${account}, laatst opgehaald op ${day}`,
    neverSynced: (account: string) => `${account}, nog niet opgehaald`,
    refreshed: (count: number) =>
      count === 0
        ? "Bijgewerkt: niets nieuws."
        : count === 1
          ? "1 nieuwe transactie opgehaald."
          : `${count} nieuwe transacties opgehaald.`,
    refreshProblem: (account: string, problem: string) => `${account}: ${problem}`,
    refreshExpired: (account: string) =>
      `${account}: de toestemming is verlopen. Koppel de bank opnieuw om te blijven ophalen.`,
    result: {
      linked: "De bank is gekoppeld. arnaq haalt je transacties op.",
      cancelled: "Het koppelen is bij de bank afgebroken. Er is niets veranderd.",
      expired: "Die koppeling was te oud of al gebruikt. Begin opnieuw met Koppel een bank.",
      failed: "Het koppelen van de bank is niet gelukt. Probeer het opnieuw.",
      noaccounts:
        "De bank gaf geen rekeningen om te lezen. Voeg je rekeningen eerst toe in het Enable Banking-controlepaneel en koppel dan opnieuw.",
      unavailable: "Banken koppelen is op deze server niet ingesteld.",
    },
  },
  savingsBalance: {
    setupTitle: "Hoeveel staat er nu op je spaarrekening?",
    setupBody:
      "Vul het totaal in dat je bank-app toont voor je spaarrekening of spaarpot, belastinggeld inbegrepen. Dit doe je één keer: vanaf vandaag telt arnaq elke storting en opname erbij.",
    checkTitle: "Klopt je spaargeld nog?",
    checkBody: (amount: string, day: string) =>
      `arnaq telt ${amount} aan spaargeld: je saldo van ${day} plus de bewegingen sindsdien. Zegt je bank-app hetzelfde?`,
    label: "Spaargeld vandaag (€)",
    placeholder: "2500",
    save: "Opslaan",
    yes: "Ja, dat klopt",
    no: "Nee, het is anders",
    none: "Ik heb geen spaargeld",
    first: (amount: string) => `Opgeslagen. Je spaargeld telt verder vanaf ${amount}.`,
    match: "Dank je, je spaargeld klopt.",
    interest: (diff: string) => `Bijgewerkt. ${diff} meer dan arnaq telde, waarschijnlijk rente.`,
    more: (diff: string) =>
      `Bijgewerkt. ${diff} meer dan arnaq telde: er mist misschien een storting, of die staat onder een andere categorie.`,
    less: (diff: string) =>
      `Bijgewerkt. ${diff} minder dan arnaq telde: er mist misschien een opname, of die staat onder een andere categorie.`,
  },
  sample: {
    banner: "Voorbeeldgegevens. Verzonnen betalingen, niets hiervan is van jou.",
    uploadHint: "Als je je eigen afschrift uploadt, worden ze vervangen.",
    useMine: "Gebruik mijn eigen",
    removing: "Bezig met verwijderen…",
    load: "Kijk rond met voorbeeldgegevens",
    loading: "Voorbeeldgegevens toevoegen…",
    loadHint:
      "Vult dit account met verzonnen betalingen, zodat je kunt zien hoe alles werkt. Je verwijdert ze met één tik.",
  },
};
