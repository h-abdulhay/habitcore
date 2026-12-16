/**
 * habitcore Scoring System (scoring.js)
 * Modular scoring engine with registerRule support.
 */

(function(window) {
    const DEFAULT_CONFIG = {
        weights: {
            completion: 0.50,
            focus: 0.25,
            consistency: 0.15,
            reflection: 0.10
        },
        levels: {
            min: 0.4,
            normal: 0.8,
            ideal: 1.0
        },
        difficultyWeights: {
            easy: 1,
            medium: 2,
            hard: 3
        },
        dailyFocusTargetMinutes: 120,
        backfillMultiplier: 0.5,
        doubleSkipAllowed: true
    };

    let customRules = [];

    function getConfig() {
        try {
            const saved = localStorage.getItem('habitcore_scoring_config');
            return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
        } catch(e) {
            return DEFAULT_CONFIG;
        }
    }

    function saveConfig(cfg) {
        localStorage.setItem('habitcore_scoring_config', JSON.stringify(cfg));
    }

    function registerRule(fn) {
        if (typeof fn === 'function') {
            customRules.push(fn);
        }
    }

    /**
     * Calculate Daily Score (0 - 100)
     * @param {Object} dayData { habits, focusMinutes, consistencyRate, reflectionDone, isRestDay, isBackfill }
     */
    function calculateDailyScore(dayData) {
        const config = getConfig();
        const weights = { ...config.weights };

        let habits = dayData.habits || [];
        let focusMinutes = dayData.focusMinutes || 0;
        let consistencyRate = dayData.consistencyRate !== undefined ? dayData.consistencyRate : 0.8;
        let reflectionDone = !!dayData.reflectionDone;
        let isRestDay = !!dayData.isRestDay;
        let isBackfill = !!dayData.isBackfill;

        // 1. Completion Score (0 - 100)
        let completionScore = 0;
        let activeHabitsCount = habits.filter(h => !h.archived).length;

        if (isRestDay || activeHabitsCount === 0) {
            // Reallocate completion weight to others
            let compWeight = weights.completion;
            delete weights.completion;
            let sumWeights = Object.values(weights).reduce((a, b) => a + b, 0);
            for (let k in weights) {
                weights[k] /= sumWeights;
            }
            completionScore = 100; // Rest day gives full completion credit
        } else {
            let totalPossibleWeight = 0;
            let earnedWeight = 0;

            habits.forEach(h => {
                let diffW = config.difficultyWeights[h.difficulty] || config.difficultyWeights.medium;
                totalPossibleWeight += diffW * config.levels.ideal;

                if (h.completed) {
                    let lvl = h.level || 'normal';
                    let lvlMult = config.levels[lvl] !== undefined ? config.levels[lvl] : config.levels.normal;
                    earnedWeight += diffW * lvlMult;
                }
            });

            completionScore = totalPossibleWeight > 0 ? (earnedWeight / totalPossibleWeight) * 100 : 100;
            if (isBackfill) {
                completionScore *= config.backfillMultiplier;
            }
        }

        // 2. Focus Score (0 - 100)
        let focusScore = Math.min(100, (focusMinutes / config.dailyFocusTargetMinutes) * 100);

        // 3. Consistency Score (0 - 100)
        let consistencyScore = Math.min(100, Math.max(0, consistencyRate * 100));

        // 4. Reflection Score (0 - 100)
        let reflectionScore = reflectionDone ? 100 : 0;

        // Weighted Sum using active weights
        let finalScore = 
            (completionScore * (weights.completion || 0)) +
            (focusScore * (weights.focus || 0)) +
            (consistencyScore * (weights.consistency || 0)) +
            (reflectionScore * (weights.reflection || 0));

        // Apply custom rules if registered
        customRules.forEach(rule => {
            try {
                finalScore = rule(finalScore, dayData, config);
            } catch(e) {
                console.error("Custom rule error:", e);
            }
        });

        return Math.round(Math.min(100, Math.max(0, finalScore)));
    }

    window.HabitcoreScoring = {
        getConfig,
        saveConfig,
        registerRule,
        calculateDailyScore
    };

})(window);
