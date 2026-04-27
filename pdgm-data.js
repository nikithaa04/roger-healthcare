// PDGM domain data — ICD-10 codes, clinical groups, weights, comorbidities
// All values approximate, derived from CY 2025 CMS reference tables for demo purposes.

const CLINICAL_GROUPS = {
  MM:      { name: "Musculoskeletal Rehab",         baseWeight: 0.82, lupaThreshold: 4 },
  NEURO:   { name: "Neuro / Stroke Rehab",          baseWeight: 1.35, lupaThreshold: 4 },
  WOUND:   { name: "Wounds",                        baseWeight: 1.45, lupaThreshold: 3 },
  COMPLEX: { name: "Complex Nursing",               baseWeight: 1.89, lupaThreshold: 3 },
  BEHAV:   { name: "Behavioral Health",             baseWeight: 0.71, lupaThreshold: 2 },
  MED:     { name: "Medication Management",         baseWeight: 0.68, lupaThreshold: 2 },
  CARDIAC: { name: "Cardiac / Circulatory",         baseWeight: 0.98, lupaThreshold: 2 },
  ENDO:    { name: "Endocrine",                     baseWeight: 0.79, lupaThreshold: 2 },
  GI:      { name: "GI / GU",                       baseWeight: 0.91, lupaThreshold: 2 },
  INFECT:  { name: "Infectious Disease",            baseWeight: 1.23, lupaThreshold: 3 },
  CANCER:  { name: "Cancer / Debility",             baseWeight: 1.56, lupaThreshold: 3 },
  RESP:    { name: "Respiratory",                   baseWeight: 1.12, lupaThreshold: 2 },
};

// Primary diagnosis search dataset — ~40 common home health ICDs
const ICD10_PRIMARY = [
  // MM
  { code: "M17.11",   desc: "Unilateral primary osteoarthritis, right knee",      group: "MM" },
  { code: "M17.12",   desc: "Unilateral primary osteoarthritis, left knee",       group: "MM" },
  { code: "S72.001A", desc: "Fracture of unspecified part of right femur, initial encounter", group: "MM" },
  { code: "M54.5",    desc: "Low back pain",                                      group: "MM" },
  { code: "M16.11",   desc: "Unilateral primary osteoarthritis, right hip",       group: "MM" },
  // NEURO
  { code: "I63.9",    desc: "Cerebral infarction, unspecified",                   group: "NEURO" },
  { code: "G35",      desc: "Multiple sclerosis",                                 group: "NEURO" },
  { code: "G20",      desc: "Parkinson's disease",                                group: "NEURO" },
  { code: "G82.50",   desc: "Quadriplegia, unspecified",                          group: "NEURO" },
  { code: "G81.90",   desc: "Hemiplegia, unspecified affecting unspecified side", group: "NEURO" },
  // WOUND
  { code: "L89.90",   desc: "Pressure ulcer of unspecified site, unspecified stage", group: "WOUND" },
  { code: "L97.109",  desc: "Non-pressure chronic ulcer of unspec lower limb",    group: "WOUND" },
  { code: "E11.621",  desc: "Type 2 diabetes mellitus with foot ulcer",           group: "WOUND" },
  { code: "T81.31XA", desc: "Disruption of external operation wound, initial",   group: "WOUND" },
  // COMPLEX
  { code: "Z45.010",  desc: "Encounter for checking cardiac pacemaker",           group: "COMPLEX" },
  { code: "Z43.1",    desc: "Encounter for attention to gastrostomy",             group: "COMPLEX" },
  { code: "T82.897A", desc: "Other specified complication of cardiac device, initial", group: "COMPLEX" },
  { code: "Z93.0",    desc: "Tracheostomy status",                                group: "COMPLEX" },
  // BEHAV
  { code: "F32.9",    desc: "Major depressive disorder, single episode, unspec",  group: "BEHAV" },
  { code: "F41.1",    desc: "Generalized anxiety disorder",                       group: "BEHAV" },
  { code: "F20.9",    desc: "Schizophrenia, unspecified",                         group: "BEHAV" },
  // MED
  { code: "Z87.39",   desc: "Personal history of other diseases of musculoskeletal", group: "MED" },
  { code: "T36.0X5A", desc: "Adverse effect of penicillins, initial encounter",   group: "MED" },
  { code: "Z79.01",   desc: "Long term (current) use of anticoagulants",          group: "MED" },
  // CARDIAC
  { code: "I50.9",    desc: "Heart failure, unspecified",                         group: "CARDIAC" },
  { code: "I25.10",   desc: "Atherosclerotic heart disease w/o angina pectoris",  group: "CARDIAC" },
  { code: "I48.91",   desc: "Unspecified atrial fibrillation",                    group: "CARDIAC" },
  { code: "I50.32",   desc: "Chronic diastolic (congestive) heart failure",       group: "CARDIAC" },
  // ENDO
  { code: "E11.9",    desc: "Type 2 diabetes mellitus without complications",     group: "ENDO" },
  { code: "E03.9",    desc: "Hypothyroidism, unspecified",                        group: "ENDO" },
  { code: "E66.9",    desc: "Obesity, unspecified",                               group: "ENDO" },
  // GI
  { code: "K57.30",   desc: "Diverticulosis of large intestine w/o complication", group: "GI" },
  { code: "N18.3",    desc: "Chronic kidney disease, stage 3 (moderate)",         group: "GI" },
  { code: "N39.0",    desc: "Urinary tract infection, site not specified",        group: "GI" },
  // INFECT
  { code: "A41.9",    desc: "Sepsis, unspecified organism",                       group: "INFECT" },
  { code: "J18.9",    desc: "Pneumonia, unspecified organism",                    group: "INFECT" },
  { code: "B37.3",    desc: "Candidiasis of vulva and vagina",                    group: "INFECT" },
  // CANCER
  { code: "C34.90",   desc: "Malignant neoplasm of unspec part of unspec bronchus/lung", group: "CANCER" },
  { code: "Z51.11",   desc: "Encounter for antineoplastic chemotherapy",          group: "CANCER" },
  { code: "R64",      desc: "Cachexia",                                           group: "CANCER" },
  // RESP
  { code: "J44.1",    desc: "COPD with (acute) exacerbation",                     group: "RESP" },
  { code: "J96.00",   desc: "Acute respiratory failure, unspec w hypoxia/hypercapnia", group: "RESP" },
  { code: "J45.50",   desc: "Severe persistent asthma, uncomplicated",            group: "RESP" },
];

// Comorbidity dataset — ~25 common secondary diagnoses
const COMORBIDITIES = [
  { code: "I50.9",    desc: "Heart failure, unspecified",                         highAcuity: true,  relatedGroups: ["CARDIAC", "RESP"] },
  { code: "J44.1",    desc: "COPD with acute exacerbation",                       highAcuity: true,  relatedGroups: ["RESP", "CARDIAC"] },
  { code: "E11.9",    desc: "Type 2 diabetes mellitus",                           highAcuity: false, relatedGroups: ["ENDO", "WOUND"] },
  { code: "N18.3",    desc: "Chronic kidney disease, stage 3",                    highAcuity: true,  relatedGroups: ["CARDIAC", "ENDO"] },
  { code: "I48.91",   desc: "Atrial fibrillation, unspecified",                   highAcuity: false, relatedGroups: ["CARDIAC"] },
  { code: "F32.9",    desc: "Major depressive disorder, single episode",          highAcuity: false, relatedGroups: ["BEHAV", "NEURO"] },
  { code: "G20",      desc: "Parkinson's disease",                                highAcuity: true,  relatedGroups: ["NEURO"] },
  { code: "M79.3",    desc: "Panniculitis, unspecified",                          highAcuity: false, relatedGroups: ["WOUND"] },
  { code: "I10",      desc: "Essential (primary) hypertension",                   highAcuity: false, relatedGroups: ["CARDIAC", "ENDO"] },
  { code: "Z87.891",  desc: "Personal history of nicotine dependence",            highAcuity: false, relatedGroups: ["RESP", "CARDIAC"] },
  { code: "E78.5",    desc: "Hyperlipidemia, unspecified",                        highAcuity: false, relatedGroups: ["CARDIAC"] },
  { code: "K57.30",   desc: "Diverticulosis of large intestine",                  highAcuity: false, relatedGroups: ["GI"] },
  { code: "G47.33",   desc: "Obstructive sleep apnea (adult)",                    highAcuity: false, relatedGroups: ["RESP", "CARDIAC"] },
  { code: "M81.0",    desc: "Age-related osteoporosis w/o pathological fracture", highAcuity: false, relatedGroups: ["MM"] },
  { code: "Z96.641",  desc: "Presence of right artificial hip joint",             highAcuity: false, relatedGroups: ["MM"] },
  { code: "F03.90",   desc: "Unspecified dementia without behavioral disturbance", highAcuity: true,  relatedGroups: ["NEURO", "BEHAV"] },
  { code: "L89.154",  desc: "Pressure ulcer of sacral region, stage 4",           highAcuity: true,  relatedGroups: ["WOUND"] },
  { code: "Z79.4",    desc: "Long term (current) use of insulin",                 highAcuity: false, relatedGroups: ["ENDO"] },
  { code: "R26.81",   desc: "Unsteadiness on feet",                               highAcuity: false, relatedGroups: ["MM", "NEURO"] },
  { code: "R32",      desc: "Unspecified urinary incontinence",                   highAcuity: false, relatedGroups: ["GI"] },
  { code: "E66.01",   desc: "Morbid (severe) obesity due to excess calories",     highAcuity: false, relatedGroups: ["ENDO"] },
  { code: "I69.354",  desc: "Hemiplegia following cerebral infarction",           highAcuity: true,  relatedGroups: ["NEURO"] },
  { code: "N39.0",    desc: "Urinary tract infection",                            highAcuity: false, relatedGroups: ["GI", "INFECT"] },
  { code: "B96.20",   desc: "Unspecified E. coli as cause of disease",            highAcuity: false, relatedGroups: ["INFECT"] },
  { code: "Z99.81",   desc: "Dependence on supplemental oxygen",                  highAcuity: true,  relatedGroups: ["RESP", "CARDIAC"] },
];

// OASIS-E functional items
const OASIS_ITEMS = [
  {
    code: "M1800",
    label: "Grooming",
    desc: "Ability to tend to personal hygiene needs (washing face/hands, hair care, shaving, etc.)",
    max: 3,
    levels: [
      "Independent — able to groom self unaided",
      "Needs some assistance — items must be laid out or set up",
      "Someone must assist throughout grooming",
      "Patient depends entirely upon someone else",
    ],
  },
  {
    code: "M1810",
    label: "Upper Body Dressing",
    desc: "Ability to dress upper body, including fasteners",
    max: 3,
    levels: [
      "Able to dress upper body without assistance",
      "Able if clothing laid out or handed to patient",
      "Someone must help patient put on upper body clothing",
      "Patient depends entirely on another person",
    ],
  },
  {
    code: "M1820",
    label: "Lower Body Dressing",
    desc: "Ability to dress lower body, including footwear",
    max: 3,
    levels: [
      "Able to dress lower body without assistance",
      "Able if clothing/shoes laid out or handed to patient",
      "Someone must help dress lower body",
      "Patient depends entirely on another person",
    ],
  },
  {
    code: "M1830",
    label: "Bathing",
    desc: "Ability to wash entire body safely (excluding back and hair)",
    max: 5,
    levels: [
      "Able to bathe self in shower or tub independently",
      "With use of devices, able to bathe self",
      "Able to bathe in shower/tub with intermittent assistance",
      "Able with continual presence of another person",
      "Unable to use shower/tub, bathed in bed/bedside chair",
      "Unable to participate effectively, totally bathed by another",
    ],
  },
  {
    code: "M1840",
    label: "Toilet Transferring",
    desc: "Ability to get to and from the toilet or bedside commode safely",
    max: 4,
    levels: [
      "Able to get to and from toilet independently",
      "When reminded, assisted, or supervised",
      "Unable to get to/from toilet but uses bedside commode",
      "Unable to get to/from toilet or commode",
      "Bedbound, unable to use bedpan/urinal",
    ],
  },
  {
    code: "M1850",
    label: "Transferring",
    desc: "Ability to safely transfer (e.g., bed to chair)",
    max: 5,
    levels: [
      "Able to transfer independently",
      "With minimal human assistance or device use",
      "Unable, but able to bear weight and pivot during transfer",
      "Unable to transfer self, unable to bear weight, but can be pivoted",
      "Bedfast, able to turn and position self",
      "Bedfast, unable to transfer or position self",
    ],
  },
  {
    code: "M1860",
    label: "Ambulation / Locomotion",
    desc: "Ability to walk safely on a variety of surfaces",
    max: 5,
    levels: [
      "Able to walk independently on even and uneven surfaces",
      "With one-handed device on even surfaces",
      "Requires two-handed device, OR human supervision",
      "Able with continuous human assistance",
      "Chairfast, able to wheel self independently",
      "Bedfast, unable to ambulate or wheel self",
    ],
  },
];

const PDGM_CONSTANTS = {
  BASE_RATE: 2008,         // CY 2025 standardized 30-day rate
  LUPA_PER_VISIT: 160,     // Average per-visit LUPA rate
  PAYMENT_RANGE_MIN: 900,
  PAYMENT_RANGE_MAX: 4200,
  FUNCTIONAL: {
    LOW:    { range: [0, 7],   multiplier: 0.85, color: "green" },
    MEDIUM: { range: [8, 15],  multiplier: 1.00, color: "amber" },
    HIGH:   { range: [16, 28], multiplier: 1.20, color: "red"   },
  },
  COMORBIDITY: {
    NONE: { multiplier: 0.95, color: "slate" },
    LOW:  { multiplier: 1.00, color: "green" },
    HIGH: { multiplier: 1.10, color: "amber" },
  },
  ADMISSION: {
    COMMUNITY:     { multiplier: 1.00 },
    INSTITUTIONAL: { multiplier: 1.08 },
  },
  TIMING: {
    EARLY: { multiplier: 1.00 },
    LATE:  { multiplier: 0.92 },
  },
};

window.PDGM_DATA = { CLINICAL_GROUPS, ICD10_PRIMARY, COMORBIDITIES, OASIS_ITEMS, PDGM_CONSTANTS };
