import type { Sentence } from "../../types";

const plain = (text: string) => ({ text });
const em = (text: string) => ({ text, em: true });

/** Text on the screens and in the components. Amounts and dates arrive formatted. */
export const ui = {
  brand: "arnaq",
  skipToContent: "Skip to content",
  nav: {
    label: "Main menu",
    overview: "today",
    forecast: "ahead",
    fixedCosts: "fixed",
    upload: "add",
    settings: "Settings",
    toSort: (n: number) => `${n} to sort`,
  },
  theme: {
    choose: "Choose theme",
    group: "Theme",
    system: "System",
    light: "Light",
    dark: "Dark",
  },
  language: { choose: "Choose language", group: "Language" },
  common: {
    cancel: "Cancel",
    unknown: "Unknown",
    noConnection: "No connection. Try again.",
    somethingWrong: (status: number) => `Something went wrong (${status}).`,
    uploadStatement: "Upload a statement",
    slide: { remove: "Slide to delete", restore: "Slide to restore", erase: "Slide to erase" },
  },
  states: {
    loading: {
      overview: "Loading overview",
      forecast: "Loading forecast",
      fixedCosts: "Loading fixed items",
      upload: "Loading upload",
      budget: "Loading budget",
      settings: "Loading settings",
      plan: "Loading the plan",
    },
    errorTitle: "That didn't work",
    errorBody:
      "Something went wrong while loading your data. Nothing is lost; try again in a moment.",
    retry: "Try again",
  },
  step: { to: (month: string) => `Go to ${month}` },
  netWorth: {
    where: "Where your money is",
    now: "now",
    savingsName: "Savings",
    nowCaption: "net worth now",
    ringLabel: (total: string, parts: string) => `Net worth now ${total}: ${parts}`,
    btwOwed: "BTW still owed",
    btwSpare: "BTW set aside, spare",
    incomeTaxOwed: "Income tax still owed",
    incomeTaxSpare: "Income tax set aside, spare",
  },
  category: {
    back: "Today",
    ofBudget: (budget: string) => `of ${budget} budget`,
    over: (amount: string) => `${amount} over`,
    count: (n: number) => `${n} ${n === 1 ? "transaction" : "transactions"}`,
    empty: "Nothing in this category this month.",
    fixedRow: "Fixed cost, paid",
    split: (fixed: string, other: string) => `${fixed} fixed costs, ${other} not fixed`,
    hint: "Tap a row to move it to another category.",
    moving: "Moving…",
    moved: "Moved",
    moveTitle: (name: string) => `Category for ${name}`,
    probably: (name: string) => `Probably ${name}?`,
    source: {
      user: "Your choice",
      learned: "Learned shop",
      rule: "Sorted by rule",
      recurring: "Fixed item",
      catalog: "Sorted automatically",
      history: "Sorted automatically",
      model: "Smart sorting",
      confirmed: "Confirmed",
      undone: "Undone",
    } as Record<string, string>,
  },
  btw: {
    title: (quarter: string) => `BTW ${quarter}`,
    aside: "the BTW in what arrives",
    pocketOf: (pocket: string, owed: string) => `${pocket} of ${owed}`,
    owed: "BTW to set aside",
    pocket: "In the BTW pocket",
    missing: "Still to set aside",
    covered: "Covered",
    surplus: "Left over after paying",
    due: "Due",
    paid: "Paid",
    ownMoney: "Of which your own money",
    sentenceMissing: (amount: string, date: string) => `Set aside ${amount} more before ${date}.`,
    sentenceCovered: (date: string) => `The pocket covers it. Pay by ${date}.`,
    sentencePaid: (date: string) => `Paid on ${date}.`,
    /** While money for the quarter can still arrive (a payment lag, or a quarter that has not ended). */
    sentenceMissingSoFar: (amount: string, until: string, due: string) =>
      `Set aside ${amount} more for what has arrived so far. Money arriving until ${until} still counts; pay by ${due}.`,
    sentenceCoveredSoFar: (until: string, due: string) =>
      `The pocket covers what has arrived so far. Money arriving until ${until} still counts; pay by ${due}.`,
    pocketOfSoFar: (pocket: string, owed: string) => `${pocket} of ${owed} so far`,
    paidAmount: (amount: string) => `${amount} paid`,
    fromSavings: "Of which in your savings",
    settings: {
      title: "BTW",
      lead: "arnaq keeps the BTW on your invoices apart, so it never looks like money to spend.",
      how: "How BTW is worked out",
      clientsHow: "How payments are matched",
      potShort: "Your savings count toward the BTW first",
      clientSummary: (lag: 0 | 1 | 2, rate: 21 | 0): string =>
        `${rate}% BTW · ${lag === 0 ? "pays in the same month" : lag === 1 ? "pays about a month later" : "pays about two months later"}`,
      intro:
        "arnaq sets aside the BTW inside what your clients pay you (the payment includes BTW), and counts a move to savings as BTW money when its name has the BTW word in it. That money is owed, so it is not part of your savings or net worth.",
      clientsTitle: "Clients who pay your invoices",
      clientsIntro:
        "A payment counts for the client whose name is on it. When a payment names two clients, the longer name counts.",
      noClients: "No clients yet, so arnaq sets no BTW aside.",
      addClient: "Add client",
      editClient: "Edit",
      editClientLabel: (name: string) => `Edit ${name}`,
      removeClient: "Remove",
      removeClientLabel: (name: string) => `Remove ${name}`,
      confirmRemoveClient: "Remove client",
      removeQuestion: (name: string) => `Remove ${name}? Its payments no longer count for the BTW.`,
      clientAdded: "Client added",
      clientSaved: "Client saved",
      clientRemoved: "Client removed",
      clientLimit: (max: number) => `You have ${max} clients, the most arnaq keeps.`,
      nameLabel: "Name on your statement",
      nameHint: "As it appears on your bank statement, for example Featurn.",
      lagLabel: "When this client pays an invoice",
      lagOption: (lag: 0 | 1 | 2): string =>
        lag === 0
          ? "In the same month"
          : lag === 1
            ? "About a month later"
            : "About two months later",
      /** One plain line about the client in the list. */
      lagSummary: (lag: 0 | 1 | 2): string =>
        lag === 0
          ? "Pays in the month of the invoice"
          : lag === 1
            ? "Pays about a month after the invoice"
            : "Pays about two months after the invoice",
      lagHint: (lag: 0 | 1 | 2): string =>
        lag === 0
          ? "Money arriving in October to December counts for the fourth quarter."
          : lag === 1
            ? "Money arriving in November to January counts for the fourth quarter."
            : "Money arriving in December to February counts for the fourth quarter.",
      rateLabel: "BTW on this client's invoices",
      rateOption: (rate: 21 | 0): string => (rate === 21 ? "21% BTW" : "0%: no BTW charged"),
      /** One plain line about the client in the list. */
      rateSummary: (rate: 21 | 0): string =>
        rate === 21
          ? "21% BTW"
          : "0%: no BTW charged, for example a business client in another EU country",
      rateHint: (rate: 21 | 0): string =>
        rate === 21
          ? "The standard rate: 21 of every 121 euros this client pays is BTW."
          : "0%: no BTW charged, for example a business client in another EU country. Their payments add nothing to the BTW.",
      saveClient: "Save client",
      settingsTitle: "BTW money",
      pocketLabel: "Word that marks BTW money",
      pocketHint:
        "Put it in the name of the savings move, for example To BTW. Leave empty for BTW.",
      potLabel: "My BTW pot is part of my savings",
      potHint:
        "My BTW money is a pot inside my savings account. arnaq counts my savings toward the BTW first, so you can see it is covered.",
      save: "Save",
      saved: "BTW settings saved",
    },
  },
  incomeTax: {
    title: (year: number) => `Income tax ${year}`,
    aside: "kept apart from client income",
    /** Estimate mode: the rate on what came in so far, of the rate on the whole year expected. */
    soFarOf: (soFar: string, expected: string, year: number) =>
      `Set aside so far ${soFar} of ${expected} expected for ${year}`,
    /** Known mode: the amount on the aanslag. */
    bill: (amount: string, year: number) => `Tax bill for ${year}: ${amount}`,
    sentenceMissing: (amount: string) => `Set aside ${amount} more to keep up.`,
    sentenceCovered: "The pocket covers what is owed so far.",
    /** Estimate mode while the tax year is still running, worded like the BTW card. */
    sentenceMissingSoFar: (amount: string, until: string) =>
      `Set aside ${amount} more for what has arrived so far. Money arriving until ${until} still counts.`,
    sentenceCoveredSoFar: (until: string) =>
      `The pocket covers what has arrived so far. Money arriving until ${until} still counts.`,
    coveredOfSoFar: (covered: string, owed: string) => `${covered} of ${owed} so far`,
    expected: (year: number) => `Expected for all of ${year}`,
    sentenceBillMissing: (amount: string) => `Set aside ${amount} more for the tax bill.`,
    sentenceBillCovered: "The pocket covers the rest of the tax bill.",
    rate: (rate: string) => `${rate}% of client income so far, without BTW`,
    pocket: "In the income tax pocket",
    fromSavings: "Of which in your savings",
    missing: "Still to set aside",
    paid: "Paid to the tax office",
    toPay: "Still to pay",
    paymentsTitle: "Payments to the tax office",
    paymentsHint: (year: number) =>
      `A payment to the tax office counts as BTW unless you pick it here as income tax for ${year}.`,
    noPayments: "No payments to the tax office this year.",
    pick: (year: number) => `Income tax ${year}`,
    pickLabel: (date: string, amount: string, year: number) =>
      `Count ${amount} paid on ${date} as income tax for ${year}`,
    unpick: "Not income tax",
    unpickLabel: (date: string, amount: string) => `${amount} paid on ${date} is not income tax`,
    pickedOther: (year: number) => `Income tax ${year}`,
    picked: "Counted as income tax",
    unpicked: "No longer counted as income tax",
    settings: {
      title: "Income tax",
      lead: "arnaq keeps part of your client income apart for the tax bill, at the rate you type in.",
      how: "How income tax is set aside",
      moneyHow: "How the income tax money is found",
      potShort: "Counted after the BTW",
      yearSummary: (rate: string, known: string | null) =>
        known === null
          ? `${rate}% of client income without BTW · estimate`
          : `${rate}% of client income without BTW · aanslag ${known}`,
      intro:
        "arnaq does no tax maths. Type the rate your adviser gives you for each tax year, and later the amount on the aanslag. arnaq applies the rate to what your BTW clients pay you, without the BTW, and keeps that apart like the BTW, so it never looks like money to spend.",
      rule: "A payment to the Belastingdienst counts as BTW unless you pick it as income tax on the year card on Ahead. Bank statements do not say which tax a payment is for, so arnaq never guesses.",
      yearsTitle: "Tax years",
      noYears: "No tax years yet, so arnaq keeps no income tax apart.",
      addYear: "Add tax year",
      editYear: "Edit",
      editYearLabel: (year: number) => `Edit ${year}`,
      removeYear: "Remove",
      removeYearLabel: (year: number) => `Remove ${year}`,
      confirmRemoveYear: "Remove tax year",
      removeQuestion: (year: number) =>
        `Remove ${year}? arnaq stops keeping income tax apart for it.`,
      yearAdded: "Tax year added",
      yearSaved: "Tax year saved",
      yearRemoved: "Tax year removed",
      yearLimit: (max: number) => `You have ${max} tax years, the most arnaq keeps.`,
      yearLabel: "Tax year",
      rateLabel: "Rate in percent",
      rateHint: "The rate your adviser gives you, for example 4.9. arnaq does not suggest one.",
      badRate: "Type the rate as a number, for example 4.9.",
      knownLabel: "Amount on the aanslag (optional)",
      knownHint: "Once the aanslag is in, type its amount: it replaces the estimate.",
      badAmount: "Type the amount as a number, for example 840.",
      rateSummary: (rate: string) => `${rate}% of client income without BTW`,
      knownSummary: (amount: string) => `Aanslag: ${amount}`,
      estimateSummary: "No aanslag yet: an estimate",
      saveYear: "Save tax year",
      settingsTitle: "Income tax money",
      onLabel: "Keep income tax apart",
      onHint: "Off: no shares, no year cards. Your tax years are kept.",
      pocketLabel: "Word that marks income tax money",
      pocketHint:
        "Put it in the name of the savings move, for example To Inkomstenbelasting. Leave empty for Inkomstenbelasting.",
      potLabel: "My income tax pot is part of my savings",
      potHint:
        "My income tax money is a pot inside my savings account. arnaq counts my savings toward the BTW first, then toward the income tax.",
      save: "Save",
      saved: "Income tax settings saved",
    },
  },
  overview: {
    title: "today",
    amountUpdate: "Update",
    amountOnce: "Just this once",
    amountUpdated: "Fixed amount updated",
    emptyTitle: (month: string) => `Nothing in ${month} yet`,
    emptyBody:
      "Upload a statement from your bank to see how this month is going. You can set a budget afterwards.",
    ringIncomeUsed: (pct: number) => `${pct}% of what came in is spent or planned`,
    ringNoBudget: "No budget set",
    ringUsed: (pct: number) => `${pct}% of the budget used or planned`,
    captionSpent: "spent",
    captionOver: "over your budget",
    captionFree: "still free",
    captionOverIncome: "more than came in",
    captionFreeIncome: "left of what came in",
    noTotalBudget: "No total budget is set, so the ring compares with what came in this month.",
    setTotalBudget: "Set a total budget",
    setBudget: "Set budget",
    noExpenses: "No expenses this month.",
    subDue: (date: string) => `due ${date}`,
    subOf: (budget: string) => `of ${budget}`,
    subOver: (amount: string) => `${amount} over`,
    whereTitle: "Where it went",
    /** `planned` is null when nothing is still to pay. */
    whereTotal: (spent: string, planned: string | null, budget: string) =>
      planned === null ? `${spent} of ${budget}` : `${spent} + ${planned} to pay of ${budget}`,
    tagFixed: "fixed",
    allCategories: (n: number) => `All ${n} categories`,
    savingsRow: {
      name: "Savings",
      savedTotal: (saved: string) => `${saved} saved in total`,
      goalOf: (saved: string, goal: string) => `${saved} of ${goal} goal`,
      // `base` is null when the goal has its own card next to this list: then it is not said twice.
      sub: (kind: "put" | "taken" | "none", base: string | null) =>
        kind === "put"
          ? `put in this month${base ? ` · ${base}` : ""}`
          : kind === "taken"
            ? `taken out this month${base ? ` · ${base}` : ""}`
            : (base ?? "nothing put in this month"),
    },
    paceTitle: "Pace of the month",
    paceAside: "everyday spending only",
    paceBridge: (fixed: string) => `Fixed costs paid so far (${fixed}) are not counted here.`,
    paceOf: (budget: string) => `of ${budget}`,
    paceAhead: (amount: string) => `${amount} under pace`,
    paceBehind: (amount: string) => `${amount} over pace`,
    paceSchedule: (amount: string) => `schedule ${amount}`,
    paceBars: (threshold: string) => `each bar is a day, number = day above ${threshold}`,
    paceSummary: (n: number, threshold: string) =>
      n === 0
        ? `No day above ${threshold} so far.`
        : `${n} ${n === 1 ? "day" : "days"} above ${threshold}.`,
    incomeTitle: "Income",
    incomeAside: (amount: string) => `${amount} in`,
    incomeReceived: (date: string) => `in on ${date}`,
    incomeExpected: (date: string) => `expected ${date}`,
    incomeMissing: "not seen",
    upcomingTitle: "Coming up",
    upcomingAll: "All",
    footnote: (n: number) =>
      `Based on ${n} ${n === 1 ? "transaction" : "transactions"} this month. Transfers between your own accounts and rows in another currency are not counted. Fixed costs still to come are already taken off what is free.`,
  },
  forecast: {
    title: "ahead",
    subEmpty: "How the coming months look",
    subRange: (n: number) => `The next ${n} months`,
    emptyTitle: "Nothing to forecast yet",
    emptyBody:
      "Upload at least one month and add your fixed items. Then you'll see here how your money develops.",
    ring: (a: number, b: number) => `${a} of ${b} months end in the plus`,
    caption: (label: string) => `more money by the end of ${label}`,
    captionLess: (label: string) => `less money by the end of ${label}`,
    captionWorth: (label: string) => `net worth by ${label}`,
    own: {
      label: "Everyday spending per month (€)",
      placeholder: "1500",
      save: "Save",
      saved: "Saved",
      errAmount: "Enter an amount, for example 1500 or 1500.50.",
    },
    basedOn: "Based on:",
    basisLabel: "What the coming months are based on",
    basis: { averages: "Averages", budget: "Budget", own: "My own" },
    byMonth: (amount: string, month: string) => `${amount} by ${month}`,
    dipPill: (n: number) => (n === 1 ? "1 month dips below €0" : `${n} months dip below €0`),
    growthPill: (amount: string, months: number) => `${amount} over ${months} months`,
    progressWorth: "Net worth over time",
    needIncomeTitle: "Add your income to see where you're heading",
    needIncomeBody:
      "Without your fixed income and fixed costs, the forecast would only subtract spending, and that is not a real forecast. Accept your income and your fixed costs on the Fixed screen and the line appears.",
    captionSpend: (label: string) => `spending through ${label}`,
    addIncome: "Add your income",
    progress: "Over time",
    horizon: "Months ahead",
    note: "Note:",
    editPlan: "Edit the plan",
  },
  plan: {
    title: "edit the plan",
    sub: (n: number) => `This month and the ${n} months after`,
    back: "Back to ahead",
    horizon: "Months ahead",
    tableCaption: "The plan: expected amounts per month",
    rowHeader: "Row",
    thisMonth: "this month",
    monthGroup: "Month",
    sections: { income: "Income", fixed: "Fixed costs", variable: "Everyday spending" },
    rows: {
      btw: "BTW set aside",
      other: "Everything else",
      uncategorised: "Uncategorised",
      incomeOther: "Other income",
    },
    footer: {
      income: "Expected income",
      expenses: "Expected expenses",
      growth: "Growth",
      incomeShort: "Income",
      expensesShort: "Expenses",
      netWorth: "Net worth after",
    },
    state: {
      suggestion: "suggestion",
      typed: "typed by you",
      planned: "planned change",
      fixed: "from the Fixed page",
      computed: "calculated",
      locked: "already happened",
      none: "nothing planned",
    },
    cell: (name: string, month: string, amount: string, state: string) =>
      `${name}, ${month}, ${amount}, ${state}`,
    legend: {
      suggestion: "suggestion",
      typed: "you typed",
      computed: "follows other numbers",
      planned: "planned change to a fixed item or income",
    },
    showAll: (n: number) => `Show all ${n} categories`,
    showFewer: "Show fewer categories",
    totals: { income: "Total income", fixed: "Total fixed costs", variable: "Total everyday" },
    add: {
      income: "Add income",
      cost: "Add fixed cost",
      incomeTitle: "Add income",
      costTitle: "Add a fixed cost",
      name: "Name",
      incomePlaceholder: "For example your client",
      costPlaceholder: "For example Gym",
      amount: "Amount in euros per month",
      day: "Day of the month",
      from: "From",
      fromHint: "The months before show nothing.",
      until: "Until",
      noEnd: "No end",
      errName: "Give it a name.",
      errAmount: "Enter an amount above zero, for example 250 or 250.50.",
      errDay: "The day must be between 1 and 31.",
      save: "Add",
      saving: "Adding…",
      created: (name: string) => `${name} added`,
    },
    emptyTitle: "Nothing to plan yet",
    emptyBody: "Upload a month and add your fixed items. Then every row of your plan appears here.",
    editor: {
      title: (name: string, month: string) => `${name} · ${month}`,
      amountLabel: "Amount in euros",
      scopeLabel: "How far does it go?",
      scopeMonth: "Only this month",
      scopeAfter: "From this month",
      save: "Save",
      saving: "Saving…",
      resetSuggestion: (amount: string) => `Reset to suggestion ${amount}`,
      resetFixed: (amount: string) => `Reset to the Fixed page, ${amount}`,
      redundant: "Same as Fixed now. Reset it, and this month follows the Fixed page again.",
      errAmount: "Enter an amount, for example 250 or 250.50.",
      saved: "Saved",
      savedAfter: "Saved, and the months after",
      resetDone: "Back to the suggestion",
    },
    why: {
      average: (amount: string, first: string, last: string) =>
        first === last
          ? `Suggestion ${amount}: your average over ${first}.`
          : `Suggestion ${amount}: your average over ${first} to ${last}.`,
      own: (amount: string) => `Suggestion ${amount}: the amount you set for everyday spending.`,
      budget: (amount: string, month: string) => `Suggestion ${amount}: your ${month} budget.`,
      carried: (amount: string, month: string) =>
        `Suggestion ${amount}: carried over from your ${month} budget.`,
      fixed: (amount: string) => `Suggestion ${amount}: from the Fixed page.`,
    },
  },
  chart: {
    aria: "Your money, month by month",
    month: (name: string, total: string, net: string) =>
      `${name}: ${total} total, ${net} this month`,
    kind: {
      actual: "Actual",
      "no-data": "No upload",
      mixed: "Current month: actual so far plus expected",
      forecast: "Forecast",
    },
    kindShort: { actual: "actual", "no-data": "no upload", mixed: "partial", forecast: "forecast" },
    viewTotal: "Total",
    viewBalance: "Net worth",
    viewMonthly: "Per month",
    viewLabel: "Chart view",
    allMonths: "All months",
    inOut: (income: string, expenses: string) => `in ${income} · out ${expenses}`,
    legendActual: "actual",
    legendForecast: "forecast",
    income: "Income",
    expenses: "Expenses",
    expectedIncome: "Expected income",
    expectedExpenses: "Expected expenses",
    growth: "Growth",
    lowest: (amount: string, day: string) =>
      `Lowest point ${amount} on ${day}, your savings counted.`,
    lowShort: (amount: string) => `low ${amount}`,
    table: { caption: "Forecast per month", month: "Month", total: "Total", growth: "Growth" },
    /** The parts under a month's Income and Expenses tiles. */
    parts: {
      total: "Total",
      incomeCount: (n: number) => `${n} ${n === 1 ? "source" : "sources"}`,
      expenseCount: (n: number) => `${n} ${n === 1 ? "part" : "parts"}`,
      noIncome: "No income is known for this month.",
      noExpenses: "No spending is known for this month.",
    },
  },
  fixed: {
    title: "fixed",
    emptyTitle: "No fixed items yet",
    emptyBody: "Add them below, or accept a suggestion once enough months are uploaded.",
    expenses: "Expenses",
    income: "Income",
    hero: {
      ringLabel: (income: string, fixed: string, leftOver: string) =>
        `Fixed costs ${fixed} of ${income} income, ${leftOver} left over`,
      ringLabelShort: (income: string, fixed: string, short: string) =>
        `Fixed costs ${fixed} are more than the ${income} income, ${short} short`,
      ringLabelNoIncome: (fixed: string) => `Fixed costs ${fixed}, no income known for this month`,
      leftOver: "left over",
      short: "short",
      fixedCaption: "fixed",
      other: "Other",
      sentence: {
        normal: (income: string, fixed: string): Sentence => [
          em(income),
          plain(" in, "),
          em(fixed),
          plain(" fixed, the rest is yours"),
        ],
        short: (income: string, fixed: string, short: string): Sentence => [
          em(income),
          plain(" in, but "),
          em(fixed),
          plain(" is fixed: "),
          em(short),
          plain(" short"),
        ],
        noIncome: (fixed: string): Sentence => [
          plain("No income known for this month. Your fixed costs add up to "),
          em(fixed),
          plain("."),
        ],
        noFixed: (income: string): Sentence => [em(income), plain(" in, and no fixed costs yet")],
      },
    },
    row: {
      progressExpenses: (total: string, done: number, count: number) =>
        `${total} · ${done} of ${count} paid`,
      progressIncome: (total: string, done: number, count: number) =>
        `${total} · ${done} of ${count} in`,
      chip: {
        paid: (date: string) => `paid ${date}`,
        received: (date: string) => `received ${date}`,
        late: (days: number) => `late +${days}d`,
        due: (date: string) => `due ${date}`,
        missed: (date: string) => `missed, expected ${date}`,
        off: "not this month",
      },
      missedEarlier: (date: string) => `missed ${date}`,
      missedNote:
        "No payment found. Paid with a different amount or under another name? Check your transactions, or pause or delete this item.",
      history: {
        label: (name: string) => `${name}: the last 6 months`,
        status: {
          paid: (amount: string) => `paid ${amount}`,
          late: (amount: string, days: number) =>
            `paid ${amount}, ${days} ${days === 1 ? "day" : "days"} late`,
          missed: (amount: string) => `missed, ${amount} was expected`,
          expected: (amount: string) => `expected ${amount}`,
          none: "nothing planned",
        },
        cell: (item: string, month: string, status: string) => `${item}, ${month}: ${status}`,
        open: (item: string, month: string, status: string) =>
          `${item}, ${month}: ${status}. Open the transactions`,
      },
    },
    suggestionsCosts: "Suggested costs",
    suggestionsIncome: "Suggested income",
    suggestionsAside: (n: number) => `${n} ${n === 1 ? "suggestion" : "suggestions"}`,
    suggestionsCard: { review: "Review", hide: "Hide" },
    suggestion: {
      months: (n: number, day: number) => `${n} months in a row, around day ${day}`,
      add: "Add",
      dismiss: "Don't show again",
    },
    item: {
      paused: "paused",
      meta: (day: number, frequency: string) => `day ${day}, ${frequency}`,
      pause: "Pause",
      resume: "Resume",
      remove: "Delete",
      confirmRemove: "Yes, delete",
      endsOn: (date: string) => `Counts until ${date}. After that it is not planned.`,
      noEnd: "No end date: it is planned for every coming month.",
      endLabel: "Last day it counts",
      saveEnd: "Set end date",
      clearEnd: "No end date",
    },
    done: {
      endSet: "End date saved",
      endCleared: "End date removed",
      added: "Added to your fixed items",
      dismissed: "Won't suggest it again",
      created: "Fixed item added",
      paused: "Paused",
      resumed: "Resumed",
      removed: "Deleted",
    },
    freq: { monthly: "per month", quarterly: "per quarter", yearly: "per year" },
    flow: {
      title: "The month in order",
      lowest: (amount: string, day: string) =>
        `Lowest point ${amount} on ${day}, counting your checking accounts and the fixed items only.`,
      neverBelow: (amount: string) =>
        `Your checking accounts never go below ${amount} this month, counting the fixed items only.`,
      fromZero: "No balance is known yet, so it starts from zero.",
      after: "balance after",
    },
    form: {
      open: "Add a fixed item",
      kind: "Kind",
      expense: "Expense",
      income: "Income",
      name: "Name",
      namePlaceholder: "For example Netflix",
      amount: "Amount (€)",
      amountPlaceholder: "12.50",
      day: "Day of the month",
      frequency: "How often",
      monthly: "Monthly",
      quarterly: "Quarterly",
      yearly: "Yearly",
      category: "Category",
      none: "None",
      counterparty: "Name on your statement",
      counterpartyHint: "What we recognise the payment by. Leave empty to use the name above.",
      pick: "Start from a transaction",
      pickHint:
        "Pick one of your transactions and the rest is filled in. Or skip this and fill it in yourself below.",
      pickSearch: "Search your transactions",
      pickNone: "No transactions found",
      pickedFrom: (name: string) => `Filled in from ${name}`,
      pickClear: "Choose another",
      pickTimes: (n: number) => `${n}×`,
      from: "From",
      save: "Save",
      errAmount: "Enter an amount, for example 12.50.",
      errName: "Give the fixed item a name.",
    },
  },
  upload: {
    title: "add",
    sub: "One statement per bank, per period",
    ring: (sorted: number, total: number) => `${sorted} of ${total} transactions sorted`,
    done: "Done",
    captionNone: "nothing uploaded yet",
    captionDone: "all sorted",
    captionLeft: "still to sort",
    sentenceNone: (): Sentence => [plain("Upload your first statement to get started.")],
    sentenceDone: (): Sentence => [
      plain("Everything is in a category. Upload the next month when you have it."),
    ],
    sentenceLeft: (): Sentence => [
      plain("Pick a category for each transaction; arnaq remembers your choice."),
    ],
    sectionUpload: "Upload a file",
    sectionSort: "To sort",
    sortAside: (n: number) => `${n} open`,
    sortAgain: "Sort again",
    sortMore: (shown: number) => `The ${shown} newest are shown here; the rest follows.`,
    sectionPrevious: "Uploaded before",
    newCount: (n: number) => `${n} new`,
    period: (from: string, to: string) => `${from} to ${to}`,
    panel: {
      pick: "Choose your bank statement",
      hint: "Drop the file here or choose it. CSV or TXT from Rabobank, Revolut, ABN AMRO, ING or Knab, or a Rabobank statement (PDF), is recognised; duplicate rows are skipped.",
      ready: (kb: number) => `${kb} kB, ready to upload`,
      other: "Another file",
      choose: "Choose file",
      options: "Options",
      account: "Account",
      accountHint: "Recognised automatically if you pick nothing.",
      automatic: "Automatic",
      month: "Month",
      monthHint: "By default the month in the file.",
      submit: "Upload",
      busy: "Uploading…",
      errType: "Choose a CSV or PDF file.",
      errSize: "This file is too large (maximum 4 MB).",
      errNone: "Choose a file first.",
      errFailed: (status: number) => `Upload failed (${status}).`,
      processed: (bank: string, period: string) => `${bank}, ${period} processed`,
      doneTitle: "Statement added",
      upToDateTitle: "Already up to date",
      sortedLine: (sorted: number, open: number) =>
        open === 0
          ? `${sorted} sorted automatically. Everything is sorted.`
          : `${sorted} sorted automatically. ${open} still need you.`,
      nothingNew: (known: number) =>
        `Every one of the ${known} transactions was already in. Nothing was added twice.`,
      savingsCheck: {
        match: (actual: string, _expected: string, _diff: string, day: string) =>
          `Savings check: ${actual} on ${day}, exactly what arnaq expected.`,
        interest: (actual: string, expected: string, diff: string, day: string) =>
          `Savings check: ${actual} on ${day}. arnaq expected ${expected}; the ${diff} extra is probably interest.`,
        off: (actual: string, expected: string, diff: string, day: string) =>
          `Savings check: your statement says ${actual} on ${day}, arnaq expected ${expected} (${diff} apart). A move to or from savings may be missing or sorted under another category.`,
      },
      latestNote: (day: string) =>
        `The newest transaction is from ${day}. Upload a newer statement when you have one.`,
      sortCta: (n: number) => `Sort the ${n}`,
      seeToday: "See today",
      statNew: "New",
      statKnown: "Already known",
      statSkipped: "Skipped",
      matched: (n: number) => `${n} fixed items linked.`,
      skippedLine: (line: number, reason: string) => `Line ${line} skipped: ${reason}`,
      skippedMore: (n: number) => `… and ${n} more`,
    },
    toast: {
      sorted: "Sorted",
      sortedAgain: (n: number) => `${n} more sorted`,
      nothingMore: "Nothing more arnaq can sort by itself",
      changed: "Category changed",
      undone: "Back in the list to sort",
      confirmed: "All confirmed",
    },
    review: {
      remember: "Remember my choice for the same shop",
      category: (name: string) => `Category for ${name}`,
      transaction: "transaction",
      choose: "Choose a category…",
      expenses: "Expenses",
      income: "Income",
      inCurrency: (currency: string) => `in ${currency}`,
      probably: (name: string) => `Probably ${name}?`,
      yes: "Yes",
      other: "Other…",
      pickTitle: (name: string) => `Category for ${name}`,
      search: "Search categories",
      close: "Close",
      noMatch: "No category found.",
      ownAccountsHint: "Not counted as income or spending",
      savingsHint: "Counts as savings, not income or spending",
      current: "Current",
    },
    transfers: {
      title: "Transfers and savings",
      aside: (n: number) => `${n} ${n === 1 ? "line" : "lines"}`,
      intro:
        "These are not counted as income or spending. If one is wrong, change its category: it is a payment after all.",
      found: "Found automatically",
      chosen: "Chosen by you",
      change: "Change",
      changeFor: (name: string) => `Change the category of ${name}`,
      more: (shown: number) => `The ${shown} newest are shown here.`,
    },
    auto: {
      title: "Sorted automatically",
      aside: (n: number) => `${n} to check`,
      intro: "arnaq sorted these. Check them: a correction is remembered for the same shop.",
      label: "Automatic",
      undo: "Undo",
      undoFor: (name: string) => `Undo the category of ${name}`,
      allCorrect: "All correct",
      showAll: (n: number) => `Show all ${n}`,
      more: (shown: number) => `The ${shown} newest are shown here.`,
      alsoChanged: (n: number) =>
        n === 1
          ? "Also changed 1 other transaction from this shop."
          : `Also changed ${n} other transactions from this shop.`,
    },
  },
  budget: {
    title: "Budget",
    intro:
      "Set how much you want to spend at most per category. An amount is saved when you leave the field. Your fixed costs count towards it too.",
    total: "Total budget for the month",
    totalPlaceholder: "Empty: sum of the categories",
    copy: (month: string) => `Copy ${month}`,
    saved: "saved",
    errAmount: "Enter an amount, for example 250 or 12.50.",
    savings: {
      title: "Savings goal",
      saved: "saved so far",
      goal: "goal",
      progress: (pct: number, left: string) => `${pct}% there · ${left} to go · one total, no pots`,
      reached: "Goal reached",
      none: "Set a goal to see your progress. One total, no pots.",
    },
    copied: (n: number) => `Copied ${n} ${n === 1 ? "budget" : "budgets"}`,
    copyNothing: "Nothing to copy from that month",
    fixedPart: (amount: string) => `${amount} fixed`,
    extraPlaceholder: "budget",
    forCategory: (name: string) => `Budget for ${name} in euros`,
  },
  settings: {
    title: "Settings",
    sub: "Your data and your rules",
    back: "Settings",
    groups: { money: "Money", data: "Your banks and data", app: "App" },
    rows: {
      account: "Account and password",
      savings: "Savings goal",
      banks: "Bank connections",
      categories: "Categories and rules",
      backup: "Backup and restore",
      erase: "Delete all my data",
    },
    values: {
      off: "Off",
      noGoal: "No goal",
      goalOf: (saved: string, goal: string) => `${saved} of ${goal}`,
      clients: (n: number) => (n === 1 ? "1 client" : `${n} clients`),
      years: (n: number) => (n === 1 ? "1 tax year" : `${n} tax years`),
      linked: (n: number) => `${n} linked`,
      learned: (n: number) => `${n} learned`,
    },
    backupHow: "What is in a backup",
    backupTitle: "Backup and restore",
    categoriesTitle: "Categories and rules",
    backup: "Backup",
    backupBody:
      "Keep a copy of everything arnaq knows about you. The backup is one file you store yourself; the list of transactions fits in a spreadsheet.",
    backupFull: "Full backup (JSON)",
    backupCsv: "Transactions (CSV)",
    appearance: "Language and theme",
    savings: {
      title: "Savings goal",
      lead: "Money you move to savings counts toward it.",
      how: "How savings are counted",
      toGo: (amount: string) => `${amount} to go`,
      intro:
        "Money you put into savings counts towards your goal, and money you take out of savings counts against it. Mark those lines as Savings when you sort them.",
      goalLabel: "Savings goal (€)",
      goalHint: "The total you want to have saved. Leave empty for no goal.",
      goalPlaceholder: "5000",
      balanceLabel: "Savings today (€)",
      balanceHint:
        "What your bank app shows for your savings now, tax money included. Change it whenever it no longer matches.",
      anchorNote: (amount: string, day: string) =>
        `Counted from ${amount} on ${day}, plus the savings moves since.`,
      potNote:
        "Your BTW pot is part of your savings (set under BTW in Settings), so your goal counts only the savings left after the BTW.",
      incomeTaxPotNote:
        "Your income tax pot is part of your savings (set under Income tax in Settings), so your goal counts only the savings left after it.",
      save: "Save",
      saved: "Saved",
      errAmount: "Enter an amount, for example 1250 or 1250.50.",
    },
    rules: "Sorting rules",
    rulesAside: (n: number) => `${n} rules`,
    smart: {
      title: "Smart sorting",
      intro:
        "arnaq always sorts what it recognises by itself. Smart sorting can also ask a language model about shops it does not know. Off by default.",
      off: "Off",
      offHint: "Nothing leaves arnaq.",
      claude: "arnaq AI",
      claudeHint: "Asks Claude (Anthropic) about unknown shops.",
      chatgpt: "Your ChatGPT plan",
      chatgptHint: "Coming later.",
      needsPlus: "Part of arnaq plus.",
      notAvailable: "Not available yet.",
      consentTitle: "Before you switch this on",
      consentSends:
        "What is sent: the name of a shop and a short description with numbers, account numbers and e-mail addresses removed.",
      consentNever:
        "What is never sent: amounts, dates, account numbers, your name, or payments to and from people.",
      consentWho:
        "Who receives it: Anthropic, which runs Claude, outside the EU. You can switch this off at any time.",
      consentAgree: "I understand and agree",
      switchOn: "Switch on",
      switchedOn: "Smart sorting is on.",
      saved: "Saved.",
    },
    restore: {
      title: "Restore a backup",
      body: "Replaces everything in arnaq with the contents of a backup file you made with Full backup. What you have now is deleted first. A backup holds no bank links: linked banks are disconnected, so link them again afterwards.",
      choose: "Choose the backup file",
      agree: "I understand that my current data is replaced",
      button: "Restore",
      working: "Restoring…",
      done: "The backup is restored.",
      notBackup: "That is not an arnaq backup file.",
    },
    erase: {
      title: "Delete my data",
      body: "Deletes all your transactions, imports, accounts, bank links, categories, rules, budgets and settings, and disconnects your linked banks. Your login stays; ask to have it removed if you want that too. This cannot be undone: download a backup first.",
      prompt: "Type delete to confirm",
      word: "delete",
      button: "Delete all my data",
      done: "All your data is deleted.",
    },
    advanced: "Advanced",
    advancedHint: "Sorting rules and the shops arnaq has learned. You rarely need these.",
    learned: {
      title: "Learned shops",
      aside: (n: number) => `${n} shops`,
      none: 'Nothing yet. When you choose a category and keep "remember my choice", the shop shows up here.',
      forget: "Forget",
      forgotten: "Forgotten",
      forgetFor: (shop: string) => `Forget ${shop}`,
      meta: (category: string, way: "in" | "out" | null) =>
        way === null ? category : `${category}, ${way === "in" ? "money in" : "money out"}`,
    },
    unknownCategory: "Unknown",
    rule: {
      ifContains: "If the name or description contains",
      ifHint: "Capitals don't matter, for example: albert heijn",
      thenPut: "Then put it in",
      choose: "Choose a category…",
      add: "Add rule",
      remove: "Remove",
      removeRule: (pattern: string) => `Remove rule ${pattern}`,
      none: "No rules yet.",
      errPattern: "A search text needs at least 2 characters.",
      errCategory: "Choose a category.",
      added: "Rule added.",
      removed: "Rule removed",
      addedSorted: (n: number) => `Rule added; ${n} transactions were sorted right away.`,
    },
  },
  welcome: {
    label: "Introduction",
    again: "How does arnaq work?",
    skip: "Skip",
    pager: (n: number) => `0${n} / 03`,
    screen: (n: number) => `Screen ${n} of 3`,
    s1: {
      title: "track\neffortlessly.",
      body: "Upload a bank statement or link your own bank. arnaq only reads; it never moves money.",
    },
    s2: {
      title: "see what's\nleft.",
      body: "See where your money goes, set budgets, and keep the BTW apart if you work for yourself.",
    },
    s3: {
      title: "secure your\ngoals.",
      body: "Set a savings goal and watch it grow with every statement you add.",
    },
    of: (a: string, b: string) => `${a} of ${b}`,
    freeToSpend: "free to spend",
    pace: "pace of the month",
    diningBudget: "dining budget",
    shoppingBudget: "shopping budget",
    goal: "goal · japan trip",
    start: "Get Started",
    sample: "Try it with sample data",
    sampleHint:
      "You'll create an account first. Then you can fill it with sample data to look around.",
  },
  banking: {
    title: "Bank connections",
    intro:
      "Link your own bank accounts and arnaq fetches the transactions for you, so you do not have to upload files. This goes through Enable Banking, a licensed service that reads bank accounts for apps like arnaq.",
    promise:
      "arnaq only reads your transactions and balances. It can never move money. Your bank asks you to agree, and that consent ends after about six months; then you link the bank again.",
    notConfigured:
      "Linking banks is not set up on this server. You can still upload your statements on the Upload screen.",
    sandbox:
      "Linking banks is off: this server has an Enable Banking test (sandbox) application, which only shows invented data. Use the production application's key.",
    unreachable:
      "Enable Banking cannot be reached right now, so linking banks is unavailable. Try again later.",
    none: "No banks linked yet.",
    backupTip:
      "Tip: make a full backup first (Backup, in Settings), so you can go back if the bank's transactions are not what you expect.",
    psuNote:
      "When arnaq fetches your transactions, your IP address and browser details go to your bank through Enable Banking, so the bank knows it is you asking.",
    link: "Link a bank",
    chooseBank: "Choose your bank",
    loadingBanks: "Loading the banks…",
    noBanks: "There is no bank to link right now.",
    linkBankLabel: (bank: string) => `Link ${bank}`,
    opening: "Opening your bank…",
    refresh: "Refresh now",
    refreshing: "Refreshing…",
    pullHint: "Pull to fetch your banks",
    pullRelease: "Let go to fetch",
    fetching: "Fetching…",
    reconnect: "Reconnect",
    reconnectLabel: (bank: string) => `Reconnect ${bank}`,
    disconnect: "Disconnect",
    disconnectLabel: (bank: string) => `Disconnect ${bank}`,
    disconnectQuestion: (bank: string) =>
      `Disconnect ${bank}? arnaq stops reading it and the consent ends. The transactions already fetched stay.`,
    confirmDisconnect: "Disconnect bank",
    disconnected: "The bank is disconnected.",
    status: {
      active: "Active",
      expired: "Consent ended",
      failed: "Did not work",
      endsSoon: "Ends soon",
    },
    daysLeft: (days: number) =>
      days === 0
        ? "The consent ends today."
        : days === 1
          ? "The consent ends tomorrow."
          : `The consent ends in ${days} days.`,
    ended: "The consent has ended. Reconnect to keep fetching transactions.",
    syncedOn: (account: string, day: string) => `${account}, last fetched on ${day}`,
    neverSynced: (account: string) => `${account}, not fetched yet`,
    refreshed: (count: number) =>
      count === 0
        ? "Up to date: nothing new."
        : count === 1
          ? "1 new transaction fetched."
          : `${count} new transactions fetched.`,
    refreshProblem: (account: string, problem: string) => `${account}: ${problem}`,
    refreshExpired: (account: string) =>
      `${account}: the consent has ended. Reconnect the bank to keep fetching.`,
    result: {
      linked: "The bank is linked. arnaq is fetching your transactions.",
      cancelled: "Linking was cancelled at the bank. Nothing changed.",
      expired: "That link was too old or already used. Start again with Link a bank.",
      failed: "Linking the bank did not work. Try again.",
      noaccounts:
        "The bank gave no accounts to read. Add your accounts in the Enable Banking control panel first, then link again.",
      unavailable: "Linking banks is not set up on this server.",
    },
  },
  savingsBalance: {
    setupTitle: "What's in your savings today?",
    setupBody:
      "Type the total your bank app shows for your savings account or pocket, tax money included. You only do this once: after today arnaq adds every move in or out.",
    checkTitle: "Do your savings still match?",
    checkBody: (amount: string, day: string) =>
      `arnaq counts ${amount} in savings: your balance of ${day} plus the moves since. Does your bank app say the same?`,
    label: "Savings today (€)",
    placeholder: "2500",
    save: "Save",
    yes: "Yes, it matches",
    no: "No, it's different",
    none: "I have no savings",
    first: (amount: string) => `Saved. Your savings count on from ${amount}.`,
    match: "Thanks, your savings match.",
    interest: (diff: string) => `Updated. ${diff} more than arnaq counted, probably interest.`,
    more: (diff: string) =>
      `Updated. ${diff} more than arnaq counted: a move into savings may be missing or sorted elsewhere.`,
    less: (diff: string) =>
      `Updated. ${diff} less than arnaq counted: a move out of savings may be missing or sorted elsewhere.`,
  },
  sample: {
    banner: "Sample data. Invented payments, nothing here is yours.",
    uploadHint: "Uploading your own statement replaces it.",
    useMine: "Use my own",
    removing: "Removing…",
    load: "Look around with sample data",
    loading: "Adding sample data…",
    loadHint:
      "Fills this account with invented payments, so you can see how everything works. You can remove it in one tap.",
  },
};
