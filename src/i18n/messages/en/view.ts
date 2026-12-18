import type { Sentence } from "../../types";

const plain = (text: string) => ({ text });
const em = (text: string) => ({ text, em: true });
/** A month name that starts a sentence: Dutch month names are lower case. */
const cap = (text: string) => {
  const s = String(text);
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** Sentences, words and labels built by the screen view models (src/lib/view). Amounts arrive formatted. */
export const view = {
  overzicht: {
    uncategorised: "Uncategorised",
    daysText: (n: number) => `${n} ${n === 1 ? "day" : "days"}`,
    headerOk: [
      (d: string): Sentence => [plain("Plenty of room, "), em(d), plain(" to go")],
      (d: string): Sentence => [
        plain("All calm: "),
        em(d),
        plain(" left, and you're in good shape"),
      ],
      (d: string): Sentence => [em(d), plain(" to go, and it looks fine")],
    ],
    headerAheadOfPace: [
      (d: string): Sentence => [plain("Spending faster than planned, "), em(d), plain(" to go")],
      (d: string): Sentence => [
        plain("Going faster than planned: ease off a little, "),
        em(d),
        plain(" left"),
      ],
    ],
    headerTight: [
      (d: string): Sentence => [plain("Getting close, "), em(d), plain(" to go")],
      (d: string): Sentence => [plain("Keep an eye on it: "), em(d), plain(" left")],
    ],
    headerOver: [
      (d: string): Sentence => [
        plain("Over the line, with "),
        em(d),
        plain(" left to keep it from growing"),
      ],
      (d: string): Sentence => [em(d), plain(" to go: spend as little as you can now")],
      (d: string): Sentence => [plain("A heavy month so far, "), em(d), plain(" to go")],
    ],
    headerLastDay: [em("Last day"), plain(" of the month")] as Sentence,
    headerDone: (month: string): Sentence => [em(cap(month)), plain(" is done")],
    headerNotStarted: [plain("This month hasn't started yet")] as Sentence,
    headerTotals: (spent: string, income: string) => `You spent ${spent}; ${income} came in.`,
    /** `fixed` is null when no fixed cost was paid: then there is nothing to split. */
    headerSpentSplit: (spent: string, fixed: string | null, everyday: string, income: string) =>
      fixed === null
        ? `Spent ${spent}. ${income} came in.`
        : `Spent ${spent}: ${fixed} fixed and ${everyday} everyday. ${income} came in.`,
    facts: {
      over: (name: string, amount: string) => `Over budget on ${name} (+${amount}).`,
      under: (name: string, amount: string) => `Under budget on ${name}, ${amount} left.`,
      income: (name: string, amount: string, date: string) =>
        `Still expecting ${name}: ${amount} on ${date}.`,
      fixed: (n: number, amount: string) =>
        `${n} fixed ${n === 1 ? "cost" : "costs"} still to pay (${amount}).`,
      unbudgeted: (amount: string) => `${amount} of it went to categories without a budget.`,
    },
    ofIncome: (spent: string, income: string): Sentence => [
      plain("You've spent "),
      em(spent),
      plain(` of the ${income} that came in this month.`),
    ],
    noBudget: (spent: string): Sentence => [
      plain("You've spent "),
      em(spent),
      plain(" this month. Set a budget to see what's free."),
    ],
    notStarted: (fixed: string): Sentence => [
      plain("This month hasn't started yet. Your fixed costs are "),
      em(fixed),
      plain("."),
    ],
    pastUnder: (diff: string): Sentence => [
      plain("You stayed "),
      em(diff),
      plain(" under your budget."),
    ],
    pastOver: (diff: string): Sentence => [
      plain("You went "),
      em(diff),
      plain(" over your budget."),
    ],
    fixedTakeAll: (fixed: string): Sentence => [
      plain("Your fixed costs ("),
      em(fixed),
      plain(") take up your whole budget."),
    ],
    justStarted: (variable: string): Sentence => [
      plain("The month has just begun: "),
      em(variable),
      plain(" for everyday spending."),
    ],
    paceUnder: (spent: string, budget: string): Sentence => [
      plain("Your everyday spending is comfortably under pace: "),
      em(spent),
      plain(` of ${budget}.`),
    ],
    paceOn: (spent: string, budget: string): Sentence => [
      plain("Your everyday spending is right on pace: "),
      em(spent),
      plain(` of ${budget}.`),
    ],
    paceOver: (spent: string, budget: string): Sentence => [
      plain("Your everyday spending is running faster than your budget: "),
      em(spent),
      plain(` of ${budget}.`),
    ],
    tone: { good: "On track", warn: "Tight", bad: "Over budget", accent: "No budget" },
    tiles: {
      budget: {
        label: "Budget",
        sub: (used: string, budget: string) => `${used} of ${budget}`,
        subNone: "Not set",
      },
      vast: {
        label: "Fixed costs",
        word: (paid: number, total: number) => `${paid}/${total} paid`,
        none: "None",
        subToGo: (amount: string) => `${amount} still to come`,
        subAllPaid: "All paid",
        subNone: "Nothing set up yet",
      },
      inkomen: {
        label: "Income",
        word: (amount: string) => `${amount} in`,
        subExpected: (amount: string) => `${amount} still expected`,
        subNone: "Nothing more expected",
        subTax: (amount: string) => `${amount} to set aside for tax`,
      },
      sparen: {
        label: "Savings",
        wordReached: "Reached",
        wordUnderway: "Under way",
        wordSaved: "Saved",
        wordNone: "Nothing yet",
        wordTaken: "Withdrawn",
        subTotalOnly: "saved in total",
        subTotal: (amount: string) => `${amount} saved in total`,
        subMonthTaken: (amount: string) => `${amount} taken out this month`,
        subOf: (amount: string, goal: string) => `${amount} of ${goal}`,
        subMonth: (amount: string) => `${amount} this month`,
        subNone: "Nothing set aside this month",
      },
    },
    attention: {
      uncategorised: (n: number) =>
        n === 1 ? "1 transaction without a category" : `${n} transactions without a category`,
      uncategorisedSub: "Sort them and arnaq remembers your choice",
      incomeMissing: (name: string) => `${name} is not in yet`,
      expenseMissing: (name: string) => `${name} has not been paid yet`,
      expectedOn: (date: string) => `Expected on ${date}, not counted`,
      foreign: (n: number) =>
        n === 1
          ? "1 row in another currency is not counted"
          : `${n} rows in another currency are not counted`,
      foreignSub: "Look at them in the list",
      sort: "Sort",
      view: "View",
      amountChanged: (name: string, now: string, was: string) =>
        `${name} is now ${now} instead of ${was}`,
      amountChangedSub: (type: "income" | "expense", date: string) =>
        type === "income"
          ? `Received on ${date}. Use the new amount from now on?`
          : `Charged on ${date}. Use the new amount from now on?`,
    },
    detail: {
      /** The one line under the sentence, whole: what is free per day, the days to go, and what is over budget. */
      line: (days: number, perDay: string | null, over: string[]) =>
        [
          perDay === null ? null : `${perDay} a day`,
          `${days} ${days === 1 ? "day" : "days"} to go`,
          over.length === 0
            ? null
            : over.length === 1
              ? `${over[0]} over`
              : over.length === 2
                ? `${over[0]} and ${over[1]} over`
                : `${over[0]}, ${over[1]} and ${over.length - 2} more over`,
        ]
          .filter(Boolean)
          .join(" · "),
    },
  },
  prognose: {
    noIncome: [
      plain(
        "No income is planned yet, so this shows spending only. Add your salary or benefits under ",
      ),
      em("Fixed costs"),
      plain(" for a real forecast."),
    ] as Sentence,
    nothing: "There is nothing to forecast yet. Upload a statement first.",
    noHistory: "No uploaded month before this one, so everyday spending is forecast as 0.",
    shortHistory: (n: number, wanted: number) =>
      `Only ${n} of the ${wanted} months of history are uploaded.`,
    single: (month: string, net: string): Sentence => [
      plain(`${cap(month)} ends at `),
      em(net),
      plain("."),
    ],
    tightBest: (tight: string, best: string): Sentence => [
      em(cap(tight)),
      plain(" gets tight, "),
      plain(`${best} is your best month.`),
    ],
    runsOut: (month: string): Sentence => [plain("Your money runs out in "), em(month), plain(".")],
    lastsBeyond: (month: string): Sentence => [
      plain("Your money lasts beyond "),
      em(month),
      plain("."),
    ],
    bestTightest: (best: string, tight: string): Sentence => [
      em(cap(best)),
      plain(` is your best month, ${tight} the tightest.`),
    ],
    detailWorth: (start: string, end: string, month: string, plus: number, total: number) =>
      `Net worth goes from ${start} to about ${end} by ${month}. ${plus} of ${total} months end in the plus.`,
    detailUp: (amount: string, month: string, plus: number, total: number) =>
      `In total your money grows by ${amount} through ${month}. ${plus} of ${total} months end in the plus.`,
    detailDown: (amount: string, month: string, plus: number, total: number) =>
      `In total your money shrinks by ${amount} through ${month}. ${plus} of ${total} months end in the plus.`,
    noteBalance:
      "Net worth adds up the accounts you uploaded and your savings; money you have not uploaded is not in it. The money you set aside for the BTW counts, and the BTW you still owe is taken off.",
    noteEstimate:
      "Forecast months are an estimate: fixed costs and income as you set them up, plus your average everyday spending.",
    noteMissed: (name: string, date: string) =>
      `${name} (expected ${date}) has not been seen and is not counted.`,
    noteSetAside: (amount: string, month: string) =>
      `Your fixed savings deposits put ${amount} aside through ${month}. That lowers the balance but is not counted as spending.`,
    /** What is inside a month's Income and Expenses tiles (see src/lib/view/month-parts.ts). */
    parts: {
      expected: "expected",
      received: "received",
      paid: "paid",
      partlyPaid: (paid: string, total: string) => `${paid} of ${total} paid`,
      otherIncome: "Other income",
      fixedCosts: "Fixed costs",
      btw: "BTW to set aside",
      incomeTax: "Income tax to set aside",
      everyday: "Everyday spending",
      items: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
      more: (n: number) => `${n} more`,
      basis: { averages: "your averages", budget: "your budgets", own: "your own amount" },
      basisActual: "actual",
      basisMixed: {
        averages: "so far plus averages",
        budget: "so far plus your budgets",
        own: "so far plus your own amount",
      },
      setAsideNote: (amount: string) =>
        `Not counted above: ${amount} was set aside for savings and the BTW.`,
    },
  },
  vasteLasten: {
    label: {
      paid: (date: string) => `paid ${date}`,
      missed: (date: string) => `missed, expected ${date}`,
      coming: (date: string) => `due ${date}`,
    },
    none: "No fixed items yet. Add them or accept a suggestion.",
    allPaid: (): Sentence => [plain("All fixed costs this month are "), em("paid"), plain(".")],
    next: (toCome: string, name: string, date: string): Sentence => [
      plain("Still "),
      em(toCome),
      plain(` to go; next up is ${name} on ${date}.`),
    ],
  },
};
