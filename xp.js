/**
 * habitcore XP Engine (xp.js)
 * Pure functions for XP calculation, combos, tier bonuses, time tolerance, and rule registration.
 */

(function(window) {
    let customRules = [];

    function registerRule(fn) {
        if (typeof fn === 'function') {
            customRules.push(fn);
        }
    }

    function calculateTimeXP(baseXP, targetTimeStr, actualTimeStr, tolerances) {
        if (!actualTimeStr) return baseXP; // If not provided, assume ideal or not checked
        let [tH, tM] = targetTimeStr.split(':').map(Number);
        let [aH, aM] = actualTimeStr.split(':').map(Number);
        let targetMin = tH * 60 + tM;
        let actualMin = aH * 60 + aM;
        let diff = Math.abs(actualMin - targetMin);

        let tol1 = (tolerances && tolerances.tier1 !== undefined) ? tolerances.tier1 : 15;
        let tol2 = (tolerances && tolerances.tier2 !== undefined) ? tolerances.tier2 : 30;

        if (diff <= tol1) {
            return baseXP * 0.7;
        } else if (diff <= tol2) {
            return baseXP * 0.4;
        } else if (diff > tol2) {
            return 0;
        }
        return baseXP;
    }

    function calculateDailyXP(dayLog, config) {
        let totalXP = 0;
        let habits = config.habits || [];
        let completedCount = 0;

        let habitLogs = dayLog.habitLogs || {}; // { habitId: { completed, value, timeVal } }
        let antiLogs = dayLog.antiLogs || {};     // { antiId: boolean }

        habits.forEach(h => {
            let log = habitLogs[h.id];
            if (log && log.completed) {
                completedCount++;
                let earned = h.xp;
                if (h.type === 'counter') {
                    let val = log.value !== undefined ? log.value : h.defaultTarget;
                    earned = Math.min(h.xp, val * h.xpPerUnit);
                } else if (h.type === 'time') {
                    earned = calculateTimeXP(h.xp, h.targetTime, log.timeVal, config.settingsDefaults.timeTolerancesMinutes);
                }

                // Focus Habit 2x multiplier
                if (dayLog.focusHabitId === h.id) {
                    earned *= 2;
                }
                totalXP += earned;
            }
        });

        // Anti-habits penalty
        let antiHabits = config.antiHabits || [];
        antiHabits.forEach(ah => {
            if (antiLogs[ah.id]) {
                totalXP -= ah.xpPenalty;
            }
        });

        // 80%+ Tier Bonus
        let tierBonuses = config.tierBonuses || [];
        let activeBonus = 0;
        tierBonuses.forEach(tb => {
            if (completedCount >= tb.minCount && completedCount <= tb.maxCount) {
                activeBonus = tb.bonus;
            }
        });
        if (completedCount >= 16) activeBonus = 14;
        totalXP += activeBonus;

        // Combos
        let combos = config.combos || [];
        combos.forEach(c => {
            let allDone = c.requiredHabits.every(hid => habitLogs[hid] && habitLogs[hid].completed);
            if (allDone) {
                totalXP += c.bonusXP;
            }
        });

        // Jackpots
        if (completedCount >= config.jackpots.mega.count) {
            totalXP += config.jackpots.mega.bonus;
        } else if (completedCount >= config.jackpots.normal.count) {
            totalXP += config.jackpots.normal.bonus;
        }

        // Apply custom rules
        customRules.forEach(rule => {
            try {
                totalXP = rule(totalXP, dayLog, config);
            } catch(e) {
                console.error("XP custom rule error:", e);
            }
        });

        let allowNeg = config.settingsDefaults && config.settingsDefaults.allowNegativeTotalXP;
        if (!allowNeg && totalXP < 0) totalXP = 0;

        return Math.round(totalXP * 10) / 10;
    }

    window.HabitcoreXP = {
        registerRule,
        calculateTimeXP,
        calculateDailyXP
    };

})(window);
