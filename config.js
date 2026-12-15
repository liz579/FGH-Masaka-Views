/*
 * ============================================================
 *  MASAKA VIEWS MORTGAGE PRE-SCREEN — DATA CONFIGURATION
 * ============================================================
 *  Edit the values below to update pricing, the exchange rate,
 *  or bank partnership terms. No other file needs to change.
 * ============================================================
 */

const MORTGAGE_CONFIG = {

  // Exchange rate used to convert the USD house total to RWF.
  // Update "usdToRwf" whenever the rate changes, and update
  // "asOf" (YYYY-MM-01) so visitors can see how current the rate is.
  // It is displayed as a month + year, e.g. "October 2026" / "Ukwakira 2026".
  exchangeRate: {
    usdToRwf: 1474,
    asOf: "2026-10-01"
  },

  // House typologies available at Masaka Views.
  // "essentialPriceUSD" is the starting price for the bare "Essential" house.
  // "standardAddOnUSD" / "luxeAddOnUSD" are added on top if that finishing is chosen.
  houseTypologies: [
    {
      id: "2bed-townhouse",
      name: "2-Bedroom / 1.5 bath Townhouse",
      essentialPriceUSD: 71750,
      standardAddOnUSD: 5600,
      luxeAddOnUSD: 10750
    },
    {
      id: "3bed-townhouse-converted",
      name: "3-Bedroom / 1.5 bath Townhouse (Converted 2BR)",
      essentialPriceUSD: 72900,
      standardAddOnUSD: 5600,
      luxeAddOnUSD: 10800
    },
    {
      id: "3bed-townhouse",
      name: "3-Bedroom / 2.5 bath Townhouse",
      essentialPriceUSD: 86250,
      standardAddOnUSD: 7050,
      luxeAddOnUSD: 14650
    },
    {
      id: "3bed-single-family",
      name: "3-Bedroom / 3 bath Single-Family Home",
      essentialPriceUSD: 132200,
      standardAddOnUSD: 11450,
      luxeAddOnUSD: 17600
    },
    {
      id: "4bed-single-family",
      name: "4-Bedroom / 3 bath Single-Family Home",
      essentialPriceUSD: 148750,
      standardAddOnUSD: 12750,
      luxeAddOnUSD: 20000
    }
  ],

  // Finishing package options. "addOnKey" matches the add-on field names above
  // (null means no add-on — the Essential house).
  finishingPackages: [
    { id: "essential", name: "None — I want the Essential house", addOnKey: null },
    { id: "standard",  name: "Standard",                           addOnKey: "standardAddOnUSD" },
    { id: "luxe",      name: "Luxe",                                addOnKey: "luxeAddOnUSD" }
  ],

  // Partner banks and the mortgage terms each one offers.
  // - loanPeriodMaxYears: longest loan term the bank offers
  // - maxLoanCoveragePercent: max % of the house value the bank will lend
  //   (can exceed 100% where a bank finances certain fees/costs as well)
  // - interestRatePercent: annual interest rate (%)
  banks: [
    { id: "bk",      name: "Bank of Kigali", loanPeriodMaxYears: 20, maxLoanCoveragePercent: 100, interestRatePercent: 15 },
    { id: "bpr",     name: "BPR Bank",       loanPeriodMaxYears: 25, maxLoanCoveragePercent: 80,  interestRatePercent: 15 },
    { id: "ecobank", name: "Ecobank",        loanPeriodMaxYears: 20, maxLoanCoveragePercent: 90,  interestRatePercent: 13 },
    { id: "equity",  name: "Equity Bank",    loanPeriodMaxYears: 20, maxLoanCoveragePercent: 100, interestRatePercent: 16 },
    { id: "ncba",    name: "NCBA",           loanPeriodMaxYears: 20, maxLoanCoveragePercent: 105, interestRatePercent: 15 }
  ],

  // A bank will not approve the applicant if the estimated monthly home
  // loan repayment is more than this fraction of their available monthly
  // income (income minus expenses minus other loan repayments).
  maxRepaymentToAvailableIncomeRatio: 0.5
};
