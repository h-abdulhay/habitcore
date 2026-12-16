/**
 * habitcore Habits & XP Configuration (habits-config.js)
 * Contains 20 default habits, anti-habits, combo rules, and setting defaults.
 */

window.HABITS_CONFIG = {
    targetTotalXP: 185,
    habits: [
        { id: "h1", name: "Wake Up (erta turish)", type: "time", targetTime: "07:00", xp: 12, category: "Intizom", timeOfDay: "Tonggi", difficulty: "medium" },
        { id: "h2", name: "Make Bed", type: "yn", xp: 3, category: "Intizom", timeOfDay: "Tonggi", difficulty: "easy" },
        { id: "h3", name: "Wash Teeth", type: "yn", xp: 3, category: "Sog'liq", timeOfDay: "Tonggi", difficulty: "easy" },
        { id: "h4", name: "Drink Water (ertalabki)", type: "yn", xp: 3, category: "Sog'liq", timeOfDay: "Tonggi", difficulty: "easy" },
        { id: "h5", name: "Breakfast", type: "yn", xp: 4, category: "Sog'liq", timeOfDay: "Tonggi", difficulty: "easy" },
        { id: "h6", name: "Books (betlar)", type: "counter", targetMax: 30, xpPerUnit: 2, defaultTarget: 20, xp: 40, category: "O'rganish", timeOfDay: "Kunduzgi", difficulty: "hard" },
        { id: "h7", name: "Don't Fizzy (gazli ichimliksiz)", type: "yn", xp: 5, category: "Anti-Habit", timeOfDay: "Istalgan vaqt", difficulty: "medium" },
        { id: "h8", name: "Learn Info", type: "yn", xp: 10, category: "O'rganish", timeOfDay: "Kunduzgi", difficulty: "medium" },
        { id: "h9", name: "Late Sleep (o'z vaqtida)", type: "time", targetTime: "23:00", xp: 10, category: "Sog'liq", timeOfDay: "Kechki", difficulty: "medium" },
        { id: "h10", name: "Sport", type: "yn", xp: 16, category: "Sport", timeOfDay: "Kunduzgi", difficulty: "hard" },
        { id: "h11", name: "Quotes", type: "yn", xp: 4, category: "Ruhiyat", timeOfDay: "Istalgan vaqt", difficulty: "easy" },
        { id: "h12", name: "Library Time (daqiqalar)", type: "counter", targetMax: 50, xpPerUnit: 0.2, defaultTarget: 50, xp: 10, category: "O'rganish", timeOfDay: "Kunduzgi", difficulty: "medium" },
        { id: "h13", name: "Telefonsiz tong (30 min)", type: "yn", xp: 5, category: "Ruhiyat", timeOfDay: "Tonggi", difficulty: "medium" },
        { id: "h14", name: "Grammar Study", type: "yn", xp: 8, category: "Tillar", timeOfDay: "Kunduzgi", difficulty: "medium" },
        { id: "h15", name: "New Words", type: "yn", xp: 8, category: "Tillar", timeOfDay: "Kunduzgi", difficulty: "medium" },
        { id: "h16", name: "Return Words", type: "yn", xp: 7, category: "Tillar", timeOfDay: "Kechki", difficulty: "medium" },
        { id: "h17", name: "Mindfulness / Meditation", type: "yn", xp: 6, category: "Ruhiyat", timeOfDay: "Kechki", difficulty: "easy" },
        { id: "h18", name: "Finance Review", type: "yn", xp: 6, category: "Moliya & Ish", timeOfDay: "Kechki", difficulty: "easy" },
        { id: "h19", name: "Family & Communication", type: "yn", xp: 8, category: "Oila & Muloqot", timeOfDay: "Kechki", difficulty: "easy" },
        { id: "h20", name: "Journaling & Planning", type: "yn", xp: 7, category: "Ko'nikma & Ijod", timeOfDay: "Kechki", difficulty: "easy" }
    ],
    antiHabits: [
        { id: "ah1", name: "Gazli ichimlik ichildi", xpPenalty: 8 },
        { id: "ah2", name: "Fast food yeyildi", xpPenalty: 10 },
        { id: "ah3", name: "Shirinlik / ortiqcha shakar", xpPenalty: 5 },
        { id: "ah4", name: "Ijtimoiy tarmoqda 2+ soat", xpPenalty: 8 },
        { id: "ah5", name: "Kechasi 01:00 dan keyin uxlash", xpPenalty: 6 }
    ],
    combos: [
        { id: "c1", name: "Tong kombosi", requiredHabits: ["h1", "h2", "h3", "h4", "h5"], bonusXP: 10 },
        { id: "c2", name: "O'rganish kombosi", requiredHabits: ["h6", "h8", "h14", "h15", "h16"], bonusXP: 14 },
        { id: "c3", name: "Tana kombosi", requiredHabits: ["h10", "h7", "h9", "h4"], bonusXP: 8 },
        { id: "c4", name: "Kitobxon kombosi", requiredHabits: ["h6", "h12", "h11"], bonusXP: 6 }
    ],
    tierBonuses: [
        { minCount: 1, maxCount: 4, bonus: 0 },
        { minCount: 5, maxCount: 8, bonus: 6 },
        { minCount: 9, maxCount: 12, bonus: 8 },
        { minCount: 13, maxCount: 15, bonus: 10 },
        { minCount: 16, maxCount: 20, bonus: 14 }
    ],
    jackpots: {
        normal: { count: 15, bonus: 30 },
        mega: { count: 20, bonus: 60 }
    },
    settingsDefaults: {
        allowNegativeTotalXP: false,
        backfillMultiplier: 0.5,
        timeTolerancesMinutes: {
            exact: 0,
            tier1: 15, // 70% XP
            tier2: 30  // 40% XP
        }
    }
};
