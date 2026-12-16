/* ============================================================
   MASAKA VIEWS MORTGAGE PRE-SCREEN — LOGIC
   ============================================================
   Reads data from MORTGAGE_CONFIG (config.js) and text from
   I18N (i18n.js), wires up the form, and recalculates the
   estimate only when the visitor clicks Calculate/Recalculate,
   in the selected language.
   ============================================================ */

(function () {
  "use strict";

  const cfg = MORTGAGE_CONFIG;
  let currentLang = "en";

  // ---- Element references ----
  const el = {
    introScreen: document.getElementById("intro-screen"),
    mainApp: document.getElementById("main-app"),
    introLangEn: document.getElementById("intro-lang-en"),
    introLangRw: document.getElementById("intro-lang-rw"),
    introContinue: document.getElementById("intro-continue"),

    langEn: document.getElementById("lang-en"),
    langRw: document.getElementById("lang-rw"),

    typology: document.getElementById("typology"),
    finishing: document.getElementById("finishing"),
    housePriceUsd: document.getElementById("house-price-usd"),
    housePriceOptionsRow: document.getElementById("house-price-options-row"),
    housePriceOptionsUsd: document.getElementById("house-price-options-usd"),
    housePriceRwf: document.getElementById("house-price-rwf"),
    exchangeRateNote: document.getElementById("exchange-rate-note"),

    deposit: document.getElementById("deposit"),
    mortgageAmount: document.getElementById("mortgage-amount"),

    income: document.getElementById("income"),
    includeSpouse: document.getElementById("include-spouse"),
    spouseIncomeWrap: document.getElementById("spouse-income-wrap"),
    spouseIncome: document.getElementById("spouse-income"),
    expenses: document.getElementById("expenses"),
    otherLoansRadios: document.getElementsByName("has-other-loans"),
    otherLoansWrap: document.getElementById("other-loans-wrap"),
    otherLoansRepayment: document.getElementById("other-loans-repayment"),

    bankFieldset: document.getElementById("bank-fieldset"),
    loanYears: document.getElementById("loan-years"),

    resultMonthlyPayment: document.getElementById("result-monthly-payment"),
    approvalBanner: document.getElementById("approval-banner"),
    approvalText: document.getElementById("approval-text"),
    coverageWarning: document.getElementById("coverage-warning"),

    calculateBtn: document.getElementById("calculate-btn"),

    qualifiedCta: document.getElementById("qualified-cta"),
    qualifiedCtaPrimary: document.getElementById("qualified-cta-primary"),
    qualifiedCtaSecondary: document.getElementById("qualified-cta-secondary"),

    detailHouseTotal: document.getElementById("detail-house-total"),
    detailDeposit: document.getElementById("detail-deposit"),
    detailMortgage: document.getElementById("detail-mortgage"),
    detailBank: document.getElementById("detail-bank"),
    detailRate: document.getElementById("detail-rate"),
    detailYears: document.getElementById("detail-years"),
    detailTotalIncome: document.getElementById("detail-total-income"),
    detailOutgoings: document.getElementById("detail-outgoings"),
    detailAvailableIncome: document.getElementById("detail-available-income"),
    detailRatio: document.getElementById("detail-ratio"),

    netlifyForm: document.getElementById("netlify-estimate-form")
  };

  // IDs of static text elements that map 1:1 to an I18N key.
  const STATIC_TEXT_MAP = {
    "intro-title": "introTitle",
    "intro-definition-heading": "introDefinitionHeading",
    "intro-paragraph-1": "introParagraph1",
    "intro-paragraph-2": "introParagraph2",
    "intro-paragraph-3": "introParagraph3",
    "intro-closing": "introClosing",
    "intro-continue": "continueButton",

    "main-title": "mainTitle",
    "main-subtitle": "mainSubtitle",
    "cta-sales-map": "ctaSalesMap",
    "cta-price-calculator": "ctaPriceCalculator",
    "cta-whatsapp-text": "ctaWhatsapp",
    "section-house-title": "sectionHouseTitle",
    "label-typology": "labelTypology",
    "label-finishing": "labelFinishing",
    "label-house-price-usd": "labelHousePriceUsd",
    "label-options-usd": "labelOptionsUsd",
    "label-house-price-rwf": "labelHousePriceRwf",
    "section-deposit-title": "sectionDepositTitle",
    "label-deposit": "labelDeposit",
    "label-mortgage-amount": "labelMortgageAmount",
    "section-income-title": "sectionIncomeTitle",
    "label-income": "labelIncome",
    "label-include-spouse": "labelIncludeSpouse",
    "label-spouse-income": "labelSpouseIncome",
    "label-expenses": "labelExpenses",
    "label-other-loans-legend": "labelOtherLoansLegend",
    "label-other-loans-no": "labelOtherLoansNo",
    "label-other-loans-yes": "labelOtherLoansYes",
    "label-other-loans-repayment": "labelOtherLoansRepayment",
    "section-bank-title": "sectionBankTitle",
    "label-bank": "labelBank",
    "label-loan-years": "labelLoanYears",
    "results-title": "resultsTitle",
    "result-label": "resultLabel",
    "detail-label-house-total": "detailLabelHouseTotal",
    "detail-label-deposit": "detailLabelDeposit",
    "detail-label-mortgage": "detailLabelMortgage",
    "detail-label-bank": "detailLabelBank",
    "detail-label-rate": "detailLabelRate",
    "detail-label-years": "detailLabelYears",
    "detail-label-total-income": "detailLabelTotalIncome",
    "detail-label-outgoings": "detailLabelOutgoings",
    "detail-label-available-income": "detailLabelAvailableIncome",
    "detail-label-ratio": "detailLabelRatio",
    "disclaimer-text": "disclaimer",

    "qualified-cta-eyebrow": "qualifiedCtaEyebrow",
    "qualified-cta-subtitle": "qualifiedCtaSubtitle",
    "qualified-cta-heading": "qualifiedCtaHeading",
    "qualified-cta-body": "qualifiedCtaBody",
    "qualified-cta-primary-text": "qualifiedCtaPrimary",
    "qualified-cta-secondary-text": "qualifiedCtaSecondary",
    "qualified-cta-footnote": "qualifiedCtaFootnote"
  };

  // ---- Formatting helpers ----
  // Comma-separated, no decimals, for both displayed results and live input typing.
  const numberFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

  function formatNumber(amount) {
    return numberFormatter.format(Math.round(amount));
  }

  function formatRwf(amount) {
    return "RWF " + formatNumber(amount);
  }

  function formatUsd(amount) {
    return "USD " + formatNumber(amount);
  }

  function formatPercent(fraction) {
    return (fraction * 100).toFixed(1) + "%";
  }

  function formatMonthYear(isoDateString, lang) {
    const date = new Date(isoDateString + "T00:00:00Z");
    const monthName = I18N[lang].monthNames[date.getUTCMonth()];
    return monthName + " " + date.getUTCFullYear();
  }

  function t(key) {
    return I18N[currentLang][key];
  }

  // ---- Thousand-separator-aware number inputs ----
  // These inputs are type="text" so commas can be shown while typing.
  // The underlying numeric value is always whatever digits remain after
  // stripping non-digit characters.
  function parseFormattedNumber(value) {
    const digitsOnly = (value || "").replace(/[^\d]/g, "");
    if (digitsOnly === "") return 0;
    const parsed = parseInt(digitsOnly, 10);
    return isNaN(parsed) ? 0 : parsed;
  }

  function attachThousandsFormatting(inputEl) {
    inputEl.addEventListener("input", () => {
      const digitsOnly = inputEl.value.replace(/[^\d]/g, "");
      inputEl.value = digitsOnly === "" ? "" : formatNumber(parseInt(digitsOnly, 10));
    });
  }

  [el.deposit, el.income, el.spouseIncome, el.expenses, el.otherLoansRepayment].forEach(attachThousandsFormatting);

  function readNumber(inputEl) {
    return parseFormattedNumber(inputEl.value);
  }

  // ---- Populate dropdowns ----
  function typologyLabel(typology) {
    return t("typologyNames")[typology.id] || typology.name;
  }

  function finishingLabel(finishing) {
    return t("finishingNames")[finishing.id] || finishing.name;
  }

  function populateSelect(selectEl, items, labelFn) {
    selectEl.innerHTML = "";
    items.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = labelFn(item);
      selectEl.appendChild(option);
    });
  }

  function refreshSelectLabels(selectEl, items, labelFn) {
    const previousValue = selectEl.value;
    Array.from(selectEl.options).forEach((option, index) => {
      option.textContent = labelFn(items[index]);
    });
    selectEl.value = previousValue;
  }

  populateSelect(el.typology, cfg.houseTypologies, typologyLabel);
  populateSelect(el.finishing, cfg.finishingPackages, finishingLabel);

  // Banks are rendered as radio buttons (not a <select>) so each bank's
  // name and key terms (max term, coverage, rate) are both visible at once.
  function getCheckedBankValue() {
    const checked = el.bankFieldset.querySelector('input[name="bank"]:checked');
    return checked ? checked.value : null;
  }

  function populateBankOptions() {
    const previousValue = getCheckedBankValue();
    el.bankFieldset.querySelectorAll(".bank-option").forEach((node) => node.remove());

    cfg.banks.forEach((bank, index) => {
      const label = document.createElement("label");
      label.className = "bank-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "bank";
      input.value = bank.id;
      input.required = true;
      input.checked = previousValue ? bank.id === previousValue : index === 0;

      const textWrap = document.createElement("span");
      textWrap.className = "bank-option-text";

      const nameSpan = document.createElement("span");
      nameSpan.className = "bank-option-name";
      nameSpan.textContent = bank.name; // bank names are proper nouns, same in both languages

      const termsSpan = document.createElement("span");
      termsSpan.className = "bank-option-terms";
      termsSpan.textContent = t("bankTermsNote")(bank);

      textWrap.appendChild(nameSpan);
      textWrap.appendChild(termsSpan);
      label.appendChild(input);
      label.appendChild(textWrap);
      el.bankFieldset.appendChild(label);
    });
  }

  populateBankOptions();

  // ---- Core calculations ----

  // Snapshot of the most recently computed estimate, used for the silent
  // background submission to Netlify Forms (see trySendEstimate below).
  let lastComputed = null;
  let lastSentSignature = null;

  // Whether Calculate has been clicked at least once (controls button
  // label and whether to show the idle placeholder or a real result).
  let hasCalculatedOnce = false;

  // Tracks which qualified-CTA button(s) the visitor clicked, so it can
  // be logged alongside their estimate. One of: "none", "find_home",
  // "whatsapp", "both".
  let ctaClicked = "none";

  // Extra cost (USD) for optional add-ons selected on the separate
  // "House & Options" price calculator, carried over via the
  // "optionsUsd" query parameter (see readPrefillFromQueryParams below).
  let extraOptionsUsd = 0;

  function getSelectedTypology() {
    return cfg.houseTypologies.find((item) => item.id === el.typology.value);
  }

  function getSelectedFinishing() {
    return cfg.finishingPackages.find((item) => item.id === el.finishing.value);
  }

  function getSelectedBank() {
    return cfg.banks.find((item) => item.id === getCheckedBankValue());
  }

  function getHouseTotalUsd() {
    const typology = getSelectedTypology();
    const finishing = getSelectedFinishing();
    if (!typology || !finishing) return 0;
    const addOn = finishing.addOnKey ? typology[finishing.addOnKey] : 0;
    return typology.essentialPriceUSD + addOn + extraOptionsUsd;
  }

  // Standard reducing-balance amortization monthly payment.
  function calculateMonthlyPayment(principal, annualRatePercent, years) {
    if (principal <= 0 || years <= 0) return 0;
    const monthlyRate = annualRatePercent / 100 / 12;
    const numPayments = years * 12;
    if (monthlyRate === 0) return principal / numPayments;
    const factor = Math.pow(1 + monthlyRate, numPayments);
    return principal * (monthlyRate * factor) / (factor - 1);
  }

  function getHasOtherLoans() {
    for (const radio of el.otherLoansRadios) {
      if (radio.checked) return radio.value === "yes";
    }
    return false;
  }

  // Keep the loan-term field capped to the selected bank's max, and
  // default it to that max whenever the bank changes.
  function syncLoanYearsToBank() {
    const bank = getSelectedBank();
    if (!bank) return;
    el.loanYears.max = bank.loanPeriodMaxYears;
    const current = parseInt(el.loanYears.value, 10);
    if (!current || current <= 0 || current > bank.loanPeriodMaxYears) {
      el.loanYears.value = bank.loanPeriodMaxYears;
    }
  }

  function applyStaticTranslations() {
    Object.keys(STATIC_TEXT_MAP).forEach((id) => {
      const node = document.getElementById(id);
      if (node) node.textContent = t(STATIC_TEXT_MAP[id]);
    });
    document.title = t("mainTitle");
    el.exchangeRateNote.textContent = t("exchangeRateNote")(
      formatNumber(cfg.exchangeRate.usdToRwf),
      formatMonthYear(cfg.exchangeRate.asOf, currentLang)
    );
  }

  function recalculate() {
    const bank = getSelectedBank();
    if (!bank) return;

    const houseTotalUsd = getHouseTotalUsd();
    const houseTotalRwf = houseTotalUsd * cfg.exchangeRate.usdToRwf;

    el.housePriceUsd.textContent = formatUsd(houseTotalUsd);
    el.housePriceOptionsRow.classList.toggle("hidden", extraOptionsUsd <= 0);
    if (extraOptionsUsd > 0) {
      el.housePriceOptionsUsd.textContent = formatUsd(extraOptionsUsd);
    }
    el.housePriceRwf.textContent = "\u2248 " + formatRwf(houseTotalRwf);

    const deposit = readNumber(el.deposit);
    const mortgageAmount = Math.max(houseTotalRwf - deposit, 0);
    el.mortgageAmount.textContent = formatRwf(mortgageAmount);

    let years = parseInt(el.loanYears.value, 10);
    if (!years || years <= 0) years = bank.loanPeriodMaxYears;
    if (years > bank.loanPeriodMaxYears) years = bank.loanPeriodMaxYears;

    const monthlyPayment = calculateMonthlyPayment(mortgageAmount, bank.interestRatePercent, years);

    // Coverage check: can this bank actually lend this much against the house?
    const maxLoanForBank = houseTotalRwf * (bank.maxLoanCoveragePercent / 100);
    if (mortgageAmount > maxLoanForBank) {
      const extraDepositNeeded = mortgageAmount - maxLoanForBank;
      el.coverageWarning.textContent = t("coverageWarning")(
        bank.name, bank.maxLoanCoveragePercent, formatRwf(maxLoanForBank), formatRwf(extraDepositNeeded)
      );
      el.coverageWarning.classList.remove("hidden");
    } else {
      el.coverageWarning.classList.add("hidden");
    }

    // Income / affordability
    const income = readNumber(el.income);
    const spouseIncome = el.includeSpouse.checked ? readNumber(el.spouseIncome) : 0;
    const totalIncome = income + spouseIncome;

    const expenses = readNumber(el.expenses);
    const otherLoansRepayment = getHasOtherLoans() ? readNumber(el.otherLoansRepayment) : 0;
    const outgoings = expenses + otherLoansRepayment;

    const availableIncome = Math.max(totalIncome - outgoings, 0);
    const ratio = availableIncome > 0 ? monthlyPayment / availableIncome : (monthlyPayment > 0 ? Infinity : 0);

    // ---- Render results ----
    el.resultMonthlyPayment.textContent = formatRwf(monthlyPayment);

    el.detailHouseTotal.textContent = formatRwf(houseTotalRwf) + " (" + formatUsd(houseTotalUsd) + ")";
    el.detailDeposit.textContent = formatRwf(deposit);
    el.detailMortgage.textContent = formatRwf(mortgageAmount);
    el.detailBank.textContent = bank.name;
    el.detailRate.textContent = bank.interestRatePercent + "%";
    el.detailYears.textContent = years + t("yearsSuffix");
    el.detailTotalIncome.textContent = formatRwf(totalIncome);
    el.detailOutgoings.textContent = formatRwf(outgoings);
    el.detailAvailableIncome.textContent = formatRwf(availableIncome);
    el.detailRatio.textContent = isFinite(ratio) ? formatPercent(ratio) : t("naText");

    const maxRatio = cfg.maxRepaymentToAvailableIncomeRatio;
    el.approvalBanner.classList.remove("approved", "rejected");

    let approvalStatus = "incomplete";
    if (totalIncome <= 0) {
      el.approvalText.textContent = t("approvalNeedIncome");
    } else if (ratio <= maxRatio) {
      el.approvalBanner.classList.add("approved");
      el.approvalText.textContent = t("approvedMessage")(formatPercent(ratio), formatPercent(maxRatio));
      approvalStatus = "approved";
    } else {
      el.approvalBanner.classList.add("rejected");
      el.approvalText.textContent = t("rejectedMessage")(formatPercent(ratio), formatPercent(maxRatio));
      approvalStatus = "rejected";
    }

    el.qualifiedCta.classList.toggle("hidden", approvalStatus !== "approved");

    // Snapshot for the silent background submission (see trySendEstimate).
    lastComputed = {
      typology: el.typology.value,
      finishing: el.finishing.value,
      housePriceUsd: Math.round(houseTotalUsd),
      housePriceRwf: Math.round(houseTotalRwf),
      deposit: Math.round(deposit),
      mortgageAmount: Math.round(mortgageAmount),
      monthlyIncome: Math.round(income),
      spouseIncome: Math.round(spouseIncome),
      expenses: Math.round(expenses),
      otherLoansRepayment: Math.round(otherLoansRepayment),
      bank: bank.name,
      loanYears: years,
      estimatedMonthlyPayment: Math.round(monthlyPayment),
      repaymentToIncomeRatio: isFinite(ratio) ? (ratio * 100).toFixed(1) + "%" : "n/a",
      approvalStatus
    };
  }

  // Resets the results area to its placeholder state, shown before the
  // visitor has clicked Calculate for the first time (or after switching
  // language while idle).
  function showIdleState() {
    el.resultMonthlyPayment.textContent = "—";
    el.detailHouseTotal.textContent = "—";
    el.detailDeposit.textContent = "—";
    el.detailMortgage.textContent = "—";
    el.detailBank.textContent = "—";
    el.detailRate.textContent = "—";
    el.detailYears.textContent = "—";
    el.detailTotalIncome.textContent = "—";
    el.detailOutgoings.textContent = "—";
    el.detailAvailableIncome.textContent = "—";
    el.detailRatio.textContent = "—";
    el.approvalBanner.classList.remove("approved", "rejected");
    el.approvalText.textContent = t("approvalNeedIncome");
    el.coverageWarning.classList.add("hidden");
    el.qualifiedCta.classList.add("hidden");
    lastComputed = null;
  }

  // Calls recalculate() if the visitor has already pressed Calculate at
  // least once, otherwise keeps/resets the idle placeholder. Used when
  // switching language, so we don't prematurely reveal a computed result.
  function refreshResultsDisplay() {
    if (hasCalculatedOnce) {
      recalculate();
    } else {
      showIdleState();
    }
  }

  function updateCalculateButtonLabel() {
    el.calculateBtn.textContent = hasCalculatedOnce ? t("recalculateButton") : t("calculateButton");
  }

  function markCtaClicked(which) {
    ctaClicked = ctaClicked === "none" || ctaClicked === which ? which : "both";
    trySendEstimate();
  }

  // ---- Language switching ----
  function setLanguage(lang) {
    currentLang = lang;
    el.langEn.classList.toggle("active", lang === "en");
    el.langRw.classList.toggle("active", lang === "rw");
    el.introLangEn.classList.toggle("active", lang === "en");
    el.introLangRw.classList.toggle("active", lang === "rw");
    refreshSelectLabels(el.typology, cfg.houseTypologies, typologyLabel);
    refreshSelectLabels(el.finishing, cfg.finishingPackages, finishingLabel);
    populateBankOptions();
    applyStaticTranslations();
    syncLoanYearsToBank();
    updateCalculateButtonLabel();
    refreshResultsDisplay();
  }

  el.langEn.addEventListener("click", () => setLanguage("en"));
  el.langRw.addEventListener("click", () => setLanguage("rw"));
  el.introLangEn.addEventListener("click", () => setLanguage("en"));
  el.introLangRw.addEventListener("click", () => setLanguage("rw"));

  // ---- Intro / consent screen ----
  el.introContinue.addEventListener("click", () => {
    el.introScreen.classList.add("hidden");
    el.mainApp.classList.remove("hidden");
  });

  // ---- Event wiring ----
  // Inputs no longer recalculate live — they only update dependent UI
  // (e.g. showing/hiding the spouse income field) until the visitor
  // explicitly clicks Calculate / Recalculate.
  function onBankChange() {
    syncLoanYearsToBank();
  }

  el.includeSpouse.addEventListener("change", () => {
    el.spouseIncomeWrap.classList.toggle("hidden", !el.includeSpouse.checked);
  });

  for (const radio of el.otherLoansRadios) {
    radio.addEventListener("change", () => {
      const hasOtherLoans = getHasOtherLoans();
      el.otherLoansWrap.classList.toggle("hidden", !hasOtherLoans);
    });
  }

  el.bankFieldset.addEventListener("change", onBankChange);

  // Prevent the form's Enter-key default submit (no server to submit to).
  document.getElementById("calculator-form").addEventListener("submit", (e) => e.preventDefault());

  el.calculateBtn.addEventListener("click", () => {
    recalculate();
    hasCalculatedOnce = true;
    updateCalculateButtonLabel();
    trySendEstimate();
  });

  el.qualifiedCtaPrimary.addEventListener("click", () => markCtaClicked("find_home"));
  el.qualifiedCtaSecondary.addEventListener("click", () => markCtaClicked("whatsapp"));

  // ---- Anonymous background submission (Netlify Forms) ----
  // No visible submit button: once the visitor has entered meaningful
  // data (an income and a selected bank), their anonymised estimate is
  // logged silently when they leave or switch away from the tab. No
  // name, ID, or other identifying details are ever collected.
  function hasMeaningfulData() {
    return !!lastComputed && lastComputed.monthlyIncome > 0 && !!lastComputed.bank;
  }

  function buildEstimateFormBody() {
    const params = new URLSearchParams();
    params.append("form-name", "mortgage-estimates");
    params.append("language", currentLang);
    Object.keys(lastComputed).forEach((key) => {
      params.append(key, String(lastComputed[key]));
    });
    params.append("ctaClicked", ctaClicked);
    params.append("timestamp", new Date().toISOString());
    return params.toString();
  }

  function trySendEstimate() {
    if (!hasMeaningfulData()) return;

    // Dedupe on the computed values and CTA-click state (not the
    // timestamp/language), so repeated tab switches with nothing new
    // don't re-submit.
    const signature = currentLang + "|" + JSON.stringify(lastComputed) + "|" + ctaClicked;
    if (signature === lastSentSignature) return;
    lastSentSignature = signature;

    const body = buildEstimateFormBody();
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/x-www-form-urlencoded" });
      navigator.sendBeacon("/", blob);
    } else {
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        keepalive: true
      }).catch(() => {});
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") trySendEstimate();
  });
  window.addEventListener("pagehide", trySendEstimate);

  // ---- Pre-fill from the "House & Options" price calculator ----
  // That separate calculator links here with ?typology=<id>&finishing=<id>
  // &optionsUsd=<n>&lang=<en|rw> so the visitor doesn't have to re-select
  // their house. Only recognized config ids / valid numbers are applied;
  // anything else is ignored so a bad link can't break the page.
  function readPrefillFromQueryParams() {
    const params = new URLSearchParams(window.location.search);

    const typologyParam = params.get("typology");
    if (typologyParam && cfg.houseTypologies.some((item) => item.id === typologyParam)) {
      el.typology.value = typologyParam;
    }

    const finishingParam = params.get("finishing");
    if (finishingParam && cfg.finishingPackages.some((item) => item.id === finishingParam)) {
      el.finishing.value = finishingParam;
    }

    const optionsUsdParam = parseFloat(params.get("optionsUsd"));
    if (isFinite(optionsUsdParam) && optionsUsdParam > 0) {
      extraOptionsUsd = Math.round(optionsUsdParam);
    }

    const langParam = params.get("lang");
    if (langParam === "en" || langParam === "rw") {
      currentLang = langParam;
    }
  }

  // ---- Initial state ----
  readPrefillFromQueryParams();
  setLanguage(currentLang);
})();

