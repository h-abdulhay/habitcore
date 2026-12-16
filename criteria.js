/**
 * habitcore Excel Habits & Bonus Criteria (criteria.js)
 * Contains 18 initial habits criteria and bonus scale rules.
 */

window.HABIT_CRITERIA = [
    {
        id: "c_1",
        name: "Wake Up",
        category: "Intizom",
        type: "vaqt",
        target: "07:00",
        xp: 12,
        max: 12,
        difficulty: "O'rta",
        rule: "Vaqtida yoki erta = 100%; 15 daqiqagacha kechiksa 70%; 30 daqiqagacha 40%; undan ko'p 0%."
    },
    {
        id: "c_2",
        name: "Make Bed",
        category: "Intizom",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 3,
        max: 3,
        difficulty: "Oson",
        rule: "Bajarilganda to'liq XP beriladi."
    },
    {
        id: "c_3",
        name: "Wash Teeth",
        category: "Sog'liq",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 3,
        max: 3,
        difficulty: "Oson",
        rule: "Bajarilganda to'liq XP beriladi."
    },
    {
        id: "c_4",
        name: "Drink Water (ertalabki stakan)",
        category: "Sog'liq",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 3,
        max: 3,
        difficulty: "Oson",
        rule: "Bajarilganda to'liq XP beriladi."
    },
    {
        id: "c_5",
        name: "Breakfast",
        category: "Sog'liq",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 4,
        max: 4,
        difficulty: "Oson",
        rule: "Bajarilganda to'liq XP beriladi."
    },
    {
        id: "c_6",
        name: "Books",
        category: "O'rganish",
        type: "bet",
        target: "20",
        xp: 40,
        max: 30,
        difficulty: "Qiyin",
        rule: "Har bet 2 XP, maksimum 30 bet (20 bet = 40 XP)."
    },
    {
        id: "c_7",
        name: "Books: Minutes (Books ichki qatori)",
        category: "O'rganish",
        type: "daqiqa",
        target: "0",
        xp: 0,
        max: 0,
        difficulty: "O'rta",
        rule: "Faqat statistika uchun, XP bermaydi (Books ning ichki qatori sifatida ko'rsat)."
    },
    {
        id: "c_8",
        name: "Call Parents",
        category: "Oila & Muloqot",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 8,
        max: 8,
        difficulty: "Oson",
        rule: "Bajarilganda to'liq XP beriladi."
    },
    {
        id: "c_9",
        name: "Don't Fizzy (gazli ichimliksiz kun)",
        category: "Anti-Habit",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 5,
        max: 5,
        difficulty: "O'rta",
        rule: "Gazli ichimlik ichilmasa to'liq XP beriladi."
    },
    {
        id: "c_10",
        name: "Learn Info",
        category: "O'rganish",
        type: "Ha/Yo'q yoki daqiqa",
        target: "1",
        xp: 10,
        max: 10,
        difficulty: "O'rta",
        rule: "Ma'lumot yoki o'qish bajarilganda XP beriladi."
    },
    {
        id: "c_11",
        name: "Late Sleep",
        category: "Sog'liq",
        type: "vaqt",
        target: "23:00",
        xp: 10,
        max: 10,
        difficulty: "O'rta",
        rule: "23:00 gacha uxlash. Wake Up bilan bir xil kechikish jadvali."
    },
    {
        id: "c_12",
        name: "Grammar",
        category: "Tillar",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 8,
        max: 8,
        difficulty: "O'rta",
        rule: "Grammatika mashg'uloti bajarilganda to'liq XP."
    },
    {
        id: "c_13",
        name: "New Words",
        category: "Tillar",
        type: "so'z",
        target: "10",
        xp: 10,
        max: 15,
        difficulty: "O'rta",
        rule: "Har so'z 1 XP, maqsad 10, maksimum 15 so'z."
    },
    {
        id: "c_14",
        name: "Sport",
        category: "Sport",
        type: "Ha/Yo'q yoki daqiqa",
        target: "1",
        xp: 16,
        max: 16,
        difficulty: "Qiyin",
        rule: "Sport mashqi bajarilganda to'liq XP beriladi."
    },
    {
        id: "c_15",
        name: "Quotes",
        category: "Ruhiyat",
        type: "Ha/Yo'q",
        target: "Ha",
        xp: 4,
        max: 4,
        difficulty: "Oson",
        rule: "Iqtiboslar o'qilganda XP beriladi."
    },
    {
        id: "c_16",
        name: "Work",
        category: "Moliya & Ish",
        type: "pul",
        target: "18",
        xp: 18,
        max: 30,
        difficulty: "Qiyin",
        rule: "Topilgan pul miqdori, har 30 birlik = 1 XP, maqsad 18 XP, maksimum 30 XP."
    },
    {
        id: "c_17",
        name: "Return Words",
        category: "Tillar",
        type: "so'z",
        target: "10",
        xp: 7,
        max: 15,
        difficulty: "O'rta",
        rule: "So'z soni (eski so'zlarni takrorlash), har so'z 0.5 XP, maksimum 15 so'z."
    },
    {
        id: "c_18",
        name: "Library Time",
        category: "O'rganish",
        type: "daqiqa",
        target: "50",
        xp: 10,
        max: 50,
        difficulty: "O'rta",
        rule: "Daqiqa, har daqiqa 0.2 XP, maksimum 50 daqiqa (10 XP)."
    }
];

window.HABIT_BONUS_TIERS = [
    { id: "b1", min: 1, max: 4, bonus: 0 },
    { id: "b2", min: 5, max: 8, bonus: 6 },
    { id: "b3", min: 9, max: 12, bonus: 8 },
    { id: "b4", min: 13, max: 15, bonus: 10 },
    { id: "b5", min: 16, max: 20, bonus: 14 }
];

// Interface for external / future XP integration
window.HabitcoreCriteria = {
    get: function() {
        try {
            const saved = localStorage.getItem('habitcore_criteria');
            if (saved) return JSON.parse(saved);
        } catch(e) {}
        return window.HABIT_CRITERIA;
    },
    set: function(criteriaList) {
        try {
            localStorage.setItem('habitcore_criteria', JSON.stringify(criteriaList));
        } catch(e) {}
    },
    reset: function() {
        try {
            localStorage.removeItem('habitcore_criteria');
        } catch(e) {}
    }
};
