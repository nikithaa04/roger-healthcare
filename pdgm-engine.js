// Pure calculation functions for PDGM grouping & payment.
// All functions take primitive inputs and return primitive outputs — easy to test.

(function () {
  const { CLINICAL_GROUPS, COMORBIDITIES, PDGM_CONSTANTS } = window.PDGM_DATA;

  function functionalLevel(totalScore) {
    const F = PDGM_CONSTANTS.FUNCTIONAL;
    if (totalScore <= F.LOW.range[1]) return "LOW";
    if (totalScore <= F.MEDIUM.range[1]) return "MEDIUM";
    return "HIGH";
  }

  function comorbidityLevel(secondaryCodes) {
    const matched = COMORBIDITIES.filter((c) => secondaryCodes.includes(c.code));
    const hasHighAcuity = matched.some((c) => c.highAcuity);
    if (matched.length === 0) return "NONE";
    if (matched.length >= 2 || hasHighAcuity) return "HIGH";
    return "LOW";
  }

  function caseMixWeight({ clinicalGroup, functional, comorbidity, admission, timing }) {
    if (!clinicalGroup) return 0;
    const base = CLINICAL_GROUPS[clinicalGroup].baseWeight;
    const fMult = PDGM_CONSTANTS.FUNCTIONAL[functional].multiplier;
    const cMult = PDGM_CONSTANTS.COMORBIDITY[comorbidity].multiplier;
    const aMult = PDGM_CONSTANTS.ADMISSION[admission].multiplier;
    const tMult = PDGM_CONSTANTS.TIMING[timing].multiplier;
    return base * fMult * cMult * aMult * tMult;
  }

  function estimatedPayment(weight) {
    return Math.round(PDGM_CONSTANTS.BASE_RATE * weight);
  }

  function lupaCheck({ clinicalGroup, visitCount }) {
    if (!clinicalGroup) return { atRisk: false, threshold: 0 };
    const threshold = CLINICAL_GROUPS[clinicalGroup].lupaThreshold;
    return {
      atRisk: visitCount < threshold,
      threshold,
      lupaPayment: visitCount * PDGM_CONSTANTS.LUPA_PER_VISIT,
    };
  }

  // Generate a HIPPS-style 5-character code for visual authenticity.
  // Real HIPPS encodes the dimensions; ours mirrors that pattern.
  function hippsCode({ timing, admission, clinicalGroup, functional, comorbidity }) {
    if (!clinicalGroup) return "—————";
    const t = timing === "EARLY" ? "1" : "2";
    const a = admission === "COMMUNITY" ? "A" : "B";
    // Map the 12 clinical groups to letters A-L
    const groupLetters = { MM: "A", NEURO: "B", WOUND: "C", COMPLEX: "D", BEHAV: "E", MED: "F", CARDIAC: "G", ENDO: "H", GI: "I", INFECT: "J", CANCER: "K", RESP: "L" };
    const g = groupLetters[clinicalGroup] || "X";
    const f = { LOW: "F", MEDIUM: "G", HIGH: "H" }[functional];
    const c = { NONE: "1", LOW: "2", HIGH: "3" }[comorbidity];
    return `${t}${a}${g}${f}${c}`;
  }

  // What-if: returns array of { itemCode, currentScore, nextScore, paymentDelta }
  function whatIfFunctional(state) {
    const { OASIS_ITEMS } = window.PDGM_DATA;
    const currentTotal = Object.values(state.functionalScores).reduce((a, b) => a + b, 0);
    const currentLevel = functionalLevel(currentTotal);
    const currentWeight = caseMixWeight({
      clinicalGroup: state.clinicalGroup,
      functional: currentLevel,
      comorbidity: state.comorbidity,
      admission: state.admission,
      timing: state.timing,
    });
    const currentPay = estimatedPayment(currentWeight);

    return OASIS_ITEMS.map((item) => {
      const currentScore = state.functionalScores[item.code] ?? 0;
      const canIncrement = currentScore < item.max;
      if (!canIncrement) {
        return { itemCode: item.code, label: item.label, currentScore, nextScore: currentScore, paymentDelta: 0, atMax: true };
      }
      const newTotal = currentTotal - currentScore + (currentScore + 1);
      const newLevel = functionalLevel(newTotal);
      const newWeight = caseMixWeight({
        clinicalGroup: state.clinicalGroup,
        functional: newLevel,
        comorbidity: state.comorbidity,
        admission: state.admission,
        timing: state.timing,
      });
      const newPay = estimatedPayment(newWeight);
      return {
        itemCode: item.code,
        label: item.label,
        currentScore,
        nextScore: currentScore + 1,
        paymentDelta: newPay - currentPay,
        crossesThreshold: newLevel !== currentLevel,
        atMax: false,
      };
    });
  }

  function comorbidityGap(clinicalGroup, currentCodes) {
    if (!clinicalGroup) return [];
    return COMORBIDITIES
      .filter((c) => c.relatedGroups.includes(clinicalGroup))
      .filter((c) => !currentCodes.includes(c.code))
      .slice(0, 3);
  }

  window.PDGM_ENGINE = {
    functionalLevel,
    comorbidityLevel,
    caseMixWeight,
    estimatedPayment,
    lupaCheck,
    hippsCode,
    whatIfFunctional,
    comorbidityGap,
  };
})();
