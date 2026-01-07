// This file contains the vaccination schedule and configuration
// Time is mapped to minutes for demo purposes as requested.

module.exports = {
    // Retry interval if a vaccine is missed (in minutes)
    retryIntervalMinutes: 1,

    // The vaccination schedule
    // minutesFromBirth: The time in minutes from the child's DOB when these become due
    schedule: [
        {
            stage: "Birth",
            minutesFromBirth: 0,
            vaccines: [
                "BCG (Tuberculosis)",
                "Hepatitis B (1st dose)",
                "Oral Polio (OPV) (Birth dose)"
            ]
        },
        {
            stage: "6 Weeks",
            minutesFromBirth: 2,
            vaccines: [
                "DTaP/Pentavalent (1st dose)",
                "Hib (1st dose)",
                "IPV (1st fractional dose)",
                "Hep B (2nd dose)",
                "PCV (1st dose)",
                "Rotavirus (Rota) (1st dose)"
            ]
        },
        {
            stage: "10 Weeks",
            minutesFromBirth: 3,
            vaccines: [
                "DTaP/Pentavalent (2nd dose)",
                "Hib (2nd dose)",
                "IPV (2nd fractional dose)",
                "Hep B (3rd dose)",
                "PCV (2nd dose)",
                "Rota (2nd dose)"
            ]
        },
        {
            stage: "14 Weeks",
            minutesFromBirth: 4,
            vaccines: [
                "DTaP/Pentavalent (3rd dose)",
                "Hib (3rd dose)",
                "IPV (3rd fractional dose)",
                "Hep B (4th dose)",
                "PCV (3rd dose)",
                "Rota (3rd dose)"
            ]
        },
        {
            stage: "9 Months",
            minutesFromBirth: 6,
            vaccines: [
                "Measles/Rubella (MR-1)",
                "Japanese Encephalitis (JE-1)",
                "PCV Booster"
            ]
        },
        {
            stage: "12-15 Months",
            minutesFromBirth: 8,
            vaccines: [
                "MMR (1st dose)",
                "Chickenpox (Varicella-1)",
                "Hepatitis A (HepA-1)",
                "DPT Booster-1",
                "Hib Booster"
            ]
        },
        {
            stage: "16-24 Months",
            minutesFromBirth: 10,
            vaccines: [
                "DPT Booster-1 (if not previously given)",
                "MR-2 (2nd dose)",
                "Vitamin A (2nd dose)",
                "JE-2"
            ]
        },
        {
            stage: "4-6 Years",
            minutesFromBirth: 12,
            vaccines: [
                "DPT Booster-2",
                "OPV Booster",
                "MMR (2nd dose)",
                "Chickenpox (2nd dose)"
            ]
        }
    ]
};
