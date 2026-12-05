/* =========================================================
   HABITFLOW
   Vanilla JavaScript Habit & Streak Tracker
   ========================================================= */


/* ================= STATE ================= */

const STORAGE_KEY = "habitflow_data";

let state = {
    habits: [],
    profile: {
        name: "Vaibhav",
        email: "hello@example.com"
    },
    theme: "dark"
};

let currentPage = "dashboard";
let currentFilter = "all";

let calendarDate = new Date();


/* ================= HELPERS ================= */

const $ = (selector) => document.querySelector(selector);

const $$ = (selector) => document.querySelectorAll(selector);

function todayString() {
    return new Date().toISOString().split("T")[0];
}

function dateString(date) {
    return date.toISOString().split("T")[0];
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


/* ================= STORAGE ================= */

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
        try {
            state = JSON.parse(saved);
        } catch {
            createDemoData();
        }
    } else {
        createDemoData();
    }

    applyTheme();
}

function createDemoData() {

    const today = new Date();

    function previousDate(days) {
        const d = new Date(today);
        d.setDate(d.getDate() - days);
        return dateString(d);
    }

    state.habits = [
        {
            id: crypto.randomUUID(),
            name: "Morning Exercise",
            description: "30 minutes of physical activity.",
            category: "Health",
            icon: "🏃",
            frequency: "daily",
            reminder: "07:00",
            active: true,
            createdAt: previousDate(30),
            completions: [
                previousDate(6),
                previousDate(5),
                previousDate(4),
                previousDate(3),
                previousDate(2),
                previousDate(1)
            ]
        },

        {
            id: crypto.randomUUID(),
            name: "Read 20 Minutes",
            description: "Read a book and learn something new.",
            category: "Learning",
            icon: "📚",
            frequency: "daily",
            reminder: "21:00",
            active: true,
            createdAt: previousDate(25),
            completions: [
                previousDate(5),
                previousDate(4),
                previousDate(3),
                previousDate(1)
            ]
        },

        {
            id: crypto.randomUUID(),
            name: "Drink Water",
            description: "Stay hydrated throughout the day.",
            category: "Health",
            icon: "💧",
            frequency: "daily",
            reminder: "10:00",
            active: true,
            createdAt: previousDate(20),
            completions: [
                previousDate(6),
                previousDate(5),
                previousDate(4),
                previousDate(3),
                previousDate(2)
            ]
        },

        {
            id: crypto.randomUUID(),
            name: "Meditation",
            description: "Take 10 minutes to clear your mind.",
            category: "Mindfulness",
            icon: "🧘",
            frequency: "daily",
            reminder: "06:30",
            active: true,
            createdAt: previousDate(18),
            completions: [
                previousDate(4),
                previousDate(3),
                previousDate(2)
            ]
        },

        {
            id: crypto.randomUUID(),
            name: "Coding Practice",
            description: "Practice DSA or backend development.",
            category: "Learning",
            icon: "💻",
            frequency: "daily",
            reminder: "19:00",
            active: true,
            createdAt: previousDate(40),
            completions: [
                previousDate(8),
                previousDate(7),
                previousDate(6),
                previousDate(5),
                previousDate(4),
                previousDate(3),
                previousDate(2),
                previousDate(1)
            ]
        },

        {
            id: crypto.randomUUID(),
            name: "Sleep Before 11 PM",
            description: "Maintain a healthy sleep schedule.",
            category: "Personal",
            icon: "😴",
            frequency: "daily",
            reminder: "22:30",
            active: true,
            createdAt: previousDate(15),
            completions: [
                previousDate(5),
                previousDate(4),
                previousDate(2)
            ]
        }
    ];

    saveState();
}


/* ================= THEME ================= */

function applyTheme() {

    document.body.classList.toggle(
        "light",
        state.theme === "light"
    );

    const toggle = $("#darkToggle");

    if (toggle) {
        toggle.checked = state.theme === "dark";
    }

    const icon = $("#themeIcon");

    if (icon) {
        icon.textContent = state.theme === "dark" ? "☾" : "☀";
    }
}

function toggleTheme() {

    state.theme = state.theme === "dark"
        ? "light"
        : "dark";

    saveState();
    applyTheme();
}


/* ================= NAVIGATION ================= */

const pageInfo = {

    dashboard: {
        title: "Dashboard",
        subtitle: "Track your progress and build better habits."
    },

    habits: {
        title: "My Habits",
        subtitle: "Create, manage and track your habits."
    },

    calendar: {
        title: "Calendar",
        subtitle: "See your consistency day by day."
    },

    statistics: {
        title: "Statistics",
        subtitle: "Understand your progress and consistency."
    },

    achievements: {
        title: "Achievements",
        subtitle: "Celebrate every milestone."
    },

    settings: {
        title: "Settings",
        subtitle: "Customize your HabitFlow experience."
    }
};

function navigate(page) {

    if (!pageInfo[page]) return;

    currentPage = page;

    $$(".nav-item").forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === page
        );
    });

    $$(".page").forEach(section => {
        section.classList.remove("active-page");
    });

    const target = $(`#${page}Page`);

    if (target) {
        target.classList.add("active-page");
    }

    $("#pageTitle").textContent = pageInfo[page].title;
    $("#pageSubtitle").textContent = pageInfo[page].subtitle;

    renderPage();

    $("#sidebar").classList.remove("open");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function renderPage() {

    if (currentPage === "dashboard") {
        renderDashboard();
    }

    if (currentPage === "habits") {
        renderHabits();
    }

    if (currentPage === "calendar") {
        renderCalendar();
    }

    if (currentPage === "statistics") {
        renderStatistics();
    }

    if (currentPage === "achievements") {
        renderAchievements();
    }

    if (currentPage === "settings") {
        renderSettings();
    }
}


/* ================= HABIT CALCULATIONS ================= */

function isCompletedToday(habit) {
    return habit.completions.includes(todayString());
}

function getCurrentStreak(habit) {

    const dates = new Set(habit.completions);

    let streak = 0;

    const cursor = new Date();

    while (dates.has(dateString(cursor))) {

        streak++;

        cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
}

function getLongestStreak(habit) {

    if (!habit.completions.length) return 0;

    const dates = [...new Set(habit.completions)]
        .sort();

    let longest = 1;
    let current = 1;

    for (let i = 1; i < dates.length; i++) {

        const previous = new Date(dates[i - 1]);
        const currentDate = new Date(dates[i]);

        const difference =
            (currentDate - previous) /
            (1000 * 60 * 60 * 24);

        if (difference === 1) {
            current++;
            longest = Math.max(longest, current);
        } else {
            current = 1;
        }
    }

    return longest;
}

function getCompletionRate(habit) {

    const created = new Date(habit.createdAt);
    const today = new Date();

    const days = Math.max(
        1,
        Math.floor(
            (today - created) /
            (1000 * 60 * 60 * 24)
        ) + 1
    );

    return Math.min(
        100,
        Math.round(
            (habit.completions.length / days) * 100
        )
    );
}

function getAllCompletions() {

    return state.habits.reduce(
        (total, habit) =>
            total + habit.completions.length,
        0
    );
}

function getOverallRate() {

    if (!state.habits.length) return 0;

    const rates = state.habits.map(
        getCompletionRate
    );

    return Math.round(
        rates.reduce((a, b) => a + b, 0) /
        rates.length
    );
}


/* ================= DASHBOARD ================= */

function renderDashboard() {

    const activeHabits =
        state.habits.filter(h => h.active);

    const completedToday =
        activeHabits.filter(isCompletedToday).length;

    const totalToday = activeHabits.length;

    const percentage =
        totalToday === 0
            ? 0
            : Math.round(
                (completedToday / totalToday) * 100
            );

    $("#todayProgress").textContent =
        `${percentage}%`;

    $("#todayProgressBar").style.width =
        `${percentage}%`;

    $("#todayProgressText").textContent =
        `${completedToday} of ${totalToday} completed`;

    let current = 0;
    let best = 0;

    state.habits.forEach(habit => {

        current = Math.max(
            current,
            getCurrentStreak(habit)
        );

        best = Math.max(
            best,
            getLongestStreak(habit)
        );
    });

    $("#currentStreak").textContent = current;
    $("#bestStreak").textContent = best;

    $("#completionRate").textContent =
        `${getOverallRate()}%`;

    renderTodayHabits();
    renderWeek();
}


/* ================= TODAY HABITS ================= */

function renderTodayHabits() {

    const container = $("#todayHabits");

    const habits =
        state.habits.filter(h => h.active);

    if (!habits.length) {

        container.innerHTML = `
            <div class="empty-state">
                No habits yet. Create your first habit.
            </div>
        `;

        return;
    }

    container.innerHTML = habits.map(habit => {

        const completed =
            isCompletedToday(habit);

        const streak =
            getCurrentStreak(habit);

        return `
            <div class="habit-row">

                <div class="habit-icon">
                    ${habit.icon}
                </div>

                <div class="habit-info">
                    <strong>
                        ${escapeHTML(habit.name)}
                    </strong>

                    <span>
                        ${escapeHTML(habit.category)}
                        ·
                        <span class="streak">
                            🔥 ${streak} day streak
                        </span>
                    </span>
                </div>

                <button
                    class="complete-btn ${completed ? "completed" : ""}"
                    onclick="toggleCompletion('${habit.id}')"
                >
                    ${completed ? "✓ Completed" : "Complete"}
                </button>

            </div>
        `;

    }).join("");
}


/* ================= WEEK ================= */

function renderWeek() {

    const container = $("#weekDays");

    const names = [
        "MON",
        "TUE",
        "WED",
        "THU",
        "FRI",
        "SAT",
        "SUN"
    ];

    const today = new Date();

    const day = today.getDay();

    const mondayOffset =
        day === 0 ? -6 : 1 - day;

    container.innerHTML = "";

    let completedDays = 0;

    for (let i = 0; i < 7; i++) {

        const date = new Date(today);

        date.setDate(
            today.getDate() +
            mondayOffset +
            i
        );

        const dateStr =
            dateString(date);

        const total =
            state.habits.filter(h => h.active).length;

        const completed =
            state.habits.filter(
                h =>
                    h.active &&
                    h.completions.includes(dateStr)
            ).length;

        const complete =
            total > 0 &&
            completed === total;

        if (complete) {
            completedDays++;
        }

        const isToday =
            dateStr === todayString();

        container.innerHTML += `
            <div class="day">

                <span>${names[i]}</span>

                <div class="
                    day-circle
                    ${complete ? "complete" : ""}
                    ${isToday ? "today" : ""}
                ">
                    ${complete ? "✓" : date.getDate()}
                </div>

            </div>
        `;
    }

    const percentage =
        Math.round(
            (completedDays / 7) * 100
        );

    $("#weeklyPercentage").textContent =
        `${percentage}%`;

    $("#weeklyBar").style.width =
        `${percentage}%`;
}


/* ================= HABIT CRUD ================= */

function openAddModal() {

    $("#modalTitle").textContent =
        "Create Habit";

    $("#editHabitId").value = "";

    $("#habitForm").reset();

    $("#modalOverlay").classList.add("show");
}

function openEditModal(id) {

    const habit =
        state.habits.find(h => h.id === id);

    if (!habit) return;

    $("#modalTitle").textContent =
        "Edit Habit";

    $("#editHabitId").value =
        habit.id;

    $("#habitName").value =
        habit.name;

    $("#habitDescription").value =
        habit.description;

    $("#habitCategory").value =
        habit.category;

    $("#habitFrequency").value =
        habit.frequency;

    $("#habitIcon").value =
        habit.icon;

    $("#habitReminder").value =
        habit.reminder || "";

    $("#modalOverlay").classList.add("show");
}

function closeModal() {
    $("#modalOverlay").classList.remove("show");
}

function saveHabit(event) {

    event.preventDefault();

    const id = $("#editHabitId").value;

    const data = {

        name: $("#habitName").value.trim(),

        description:
            $("#habitDescription").value.trim(),

        category:
            $("#habitCategory").value,

        frequency:
            $("#habitFrequency").value,

        icon:
            $("#habitIcon").value,

        reminder:
            $("#habitReminder").value,

        active: true
    };

    if (!data.name) {
        showToast("Please enter a habit name.");
        return;
    }

    if (id) {

        const habit =
            state.habits.find(h => h.id === id);

        if (habit) {
            Object.assign(habit, data);
        }

        showToast("Habit updated successfully.");

    } else {

        state.habits.push({
            id: crypto.randomUUID(),
            ...data,
            createdAt: todayString(),
            completions: []
        });

        showToast("Habit created successfully 🎉");
    }

    saveState();
    closeModal();

    renderPage();
}


/* ================= COMPLETION ================= */

function toggleCompletion(id) {

    const habit =
        state.habits.find(h => h.id === id);

    if (!habit) return;

    const today =
        todayString();

    const index =
        habit.completions.indexOf(today);

    if (index === -1) {

        habit.completions.push(today);

        showToast(
            `${habit.name} completed 🎉`
        );

    } else {

        habit.completions.splice(
            index,
            1
        );

        showToast(
            `${habit.name} marked incomplete.`
        );
    }

    saveState();
    renderPage();
}


/* ================= HABITS PAGE ================= */

function renderHabits() {

    const container =
        $("#allHabits");

    let habits =
        [...state.habits];

    const search =
        $("#habitSearch").value
            .toLowerCase()
            .trim();

    if (search) {

        habits =
            habits.filter(habit =>
                habit.name
                    .toLowerCase()
                    .includes(search) ||
                habit.category
                    .toLowerCase()
                    .includes(search)
            );
    }

    if (currentFilter === "active") {
        habits =
            habits.filter(h => h.active);
    }

    if (currentFilter === "paused") {
        habits =
            habits.filter(h => !h.active);
    }

    if (!habits.length) {

        container.innerHTML = `
            <div class="empty-state">
                No habits found.
            </div>
        `;

        return;
    }

    container.innerHTML =
        habits.map(habit => {

            const streak =
                getCurrentStreak(habit);

            const rate =
                getCompletionRate(habit);

            return `
                <article class="habit-card">

                    <div class="habit-card-top">

                        <div class="habit-icon">
                            ${habit.icon}
                        </div>

                        <button
                            class="menu-dots"
                            onclick="toggleHabitStatus('${habit.id}')"
                        >
                            ⋮
                        </button>

                    </div>

                    <h3>
                        ${escapeHTML(habit.name)}
                    </h3>

                    <p>
                        ${escapeHTML(habit.description)}
                    </p>

                    <div class="habit-meta">

                        <span class="badge">
                            ${escapeHTML(habit.category)}
                        </span>

                        <span class="badge">
                            ${habit.frequency}
                        </span>

                        <span class="badge">
                            ${rate}% consistency
                        </span>

                    </div>

                    <div class="habit-card-footer">

                        <strong>
                            🔥 ${streak} day streak
                        </strong>

                        <div class="card-actions">

                            <button
                                class="small-action"
                                onclick="openEditModal('${habit.id}')"
                            >
                                Edit
                            </button>

                            <button
                                class="small-action delete"
                                onclick="deleteHabit('${habit.id}')"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                </article>
            `;

        }).join("");
}

function toggleHabitStatus(id) {

    const habit =
        state.habits.find(h => h.id === id);

    if (!habit) return;

    habit.active = !habit.active;

    saveState();
    renderPage();

    showToast(
        habit.active
            ? "Habit activated."
            : "Habit paused."
    );
}

function deleteHabit(id) {

    const habit =
        state.habits.find(h => h.id === id);

    if (!habit) return;

    const confirmed =
        confirm(
            `Delete "${habit.name}"?\n\nThis will also remove its completion history.`
        );

    if (!confirmed) return;

    state.habits =
        state.habits.filter(
            h => h.id !== id
        );

    saveState();

    renderPage();

    showToast("Habit deleted.");
}


/* ================= CALENDAR ================= */

function renderCalendar() {

    const year =
        calendarDate.getFullYear();

    const month =
        calendarDate.getMonth();

    const monthName =
        calendarDate.toLocaleDateString(
            "en-US",
            {
                month: "long",
                year: "numeric"
            }
        );

    $("#calendarMonth").textContent =
        monthName;

    const container =
        $("#calendarGrid");

    const firstDay =
        new Date(
            year,
            month,
            1
        );

    const lastDay =
        new Date(
            year,
            month + 1,
            0
        );

    let startDay =
        firstDay.getDay();

    startDay =
        startDay === 0 ? 6 : startDay - 1;

    container.innerHTML = "";

    for (let i = 0; i < startDay; i++) {

        container.innerHTML += `
            <div class="calendar-day empty"></div>
        `;
    }

    for (
        let day = 1;
        day <= lastDay.getDate();
        day++
    ) {

        const date =
            new Date(
                year,
                month,
                day
            );

        const dateStr =
            dateString(date);

        const active =
            state.habits.filter(h => h.active);

        const completed =
            active.filter(
                h =>
                    h.completions
                        .includes(dateStr)
            ).length;

        let status = "";

        if (
            active.length > 0 &&
            completed === active.length
        ) {
            status = "completed";
        } else if (completed > 0) {
            status = "partial";
        } else if (
            date < new Date() &&
            active.length > 0
        ) {
            status = "missed";
        }

        const isToday =
            dateStr === todayString();

        container.innerHTML += `
            <div
                class="
                    calendar-day
                    ${isToday ? "today" : ""}
                "
            >

                <div class="calendar-number">
                    ${day}
                </div>

                ${
                    status
                        ? `<div class="calendar-status ${status}"></div>`
                        : ""
                }

            </div>
        `;
    }
}


/* ================= STATISTICS ================= */

function renderStatistics() {

    $("#totalHabitsStat").textContent =
        state.habits.length;

    $("#totalCompletionsStat").textContent =
        getAllCompletions();

    let best = 0;

    state.habits.forEach(habit => {

        best = Math.max(
            best,
            getLongestStreak(habit)
        );
    });

    $("#bestStreakStat").textContent =
        best;

    $("#consistencyStat").textContent =
        `${getOverallRate()}%`;

    renderWeeklyChart();
    renderPerformance();
}

function renderWeeklyChart() {

    const container =
        $("#weeklyChart");

    const today =
        new Date();

    const names = [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat",
        "Sun"
    ];

    const values = [];

    const day =
        today.getDay();

    const mondayOffset =
        day === 0 ? -6 : 1 - day;

    for (let i = 0; i < 7; i++) {

        const date =
            new Date(today);

        date.setDate(
            today.getDate() +
            mondayOffset +
            i
        );

        const dateStr =
            dateString(date);

        const completed =
            state.habits.reduce(
                (total, habit) =>
                    total +
                    (
                        habit.completions
                            .includes(dateStr)
                            ? 1
                            : 0
                    ),
                0
            );

        values.push(completed);
    }

    const max =
        Math.max(...values, 1);

    container.innerHTML =
        values.map((value, index) => {

            const height =
                Math.max(
                    4,
                    (value / max) * 180
                );

            return `
                <div class="bar-wrapper">

                    <div
                        class="bar"
                        style="height:${height}px"
                        title="${value} completions"
                    ></div>

                    <span class="bar-label">
                        ${names[index]}
                    </span>

                </div>
            `;

        }).join("");
}

function renderPerformance() {

    const container =
        $("#habitPerformance");

    if (!state.habits.length) {
        container.innerHTML =
            "<p>No habits available.</p>";
        return;
    }

    container.innerHTML =
        state.habits.map(habit => {

            const rate =
                getCompletionRate(habit);

            return `
                <div class="performance-row">

                    <div class="performance-info">

                        <span>
                            ${habit.icon}
                            ${escapeHTML(habit.name)}
                        </span>

                        <span>
                            ${rate}%
                        </span>

                    </div>

                    <div class="performance-progress">
                        <div
                            style="width:${rate}%"
                        ></div>
                    </div>

                </div>
            `;

        }).join("");
}


/* ================= ACHIEVEMENTS ================= */

function renderAchievements() {

    const container =
        $("#achievementGrid");

    let completions =
        getAllCompletions();

    let bestStreak = 0;

    state.habits.forEach(habit => {

        bestStreak =
            Math.max(
                bestStreak,
                getLongestStreak(habit)
            );
    });

    const achievements = [

        {
            icon: "🔥",
            title: "7 Day Streak",
            description: "Maintain a streak of 7 consecutive days.",
            unlocked: bestStreak >= 7
        },

        {
            icon: "🚀",
            title: "30 Day Streak",
            description: "Maintain a streak of 30 consecutive days.",
            unlocked: bestStreak >= 30
        },

        {
            icon: "💯",
            title: "100 Completions",
            description: "Complete habits 100 times.",
            unlocked: completions >= 100
        },

        {
            icon: "🏆",
            title: "Perfect Week",
            description: "Complete every active habit for 7 days.",
            unlocked: checkPerfectWeek()
        },

        {
            icon: "⭐",
            title: "5 Habits",
            description: "Create at least five habits.",
            unlocked: state.habits.length >= 5
        },

        {
            icon: "🎯",
            title: "90% Consistency",
            description: "Reach an overall consistency of 90%.",
            unlocked: getOverallRate() >= 90
        }

    ];

    container.innerHTML =
        achievements.map(a => {

            return `
                <div class="
                    achievement-card
                    ${a.unlocked ? "" : "locked"}
                ">

                    <div class="achievement-icon">
                        ${a.icon}
                    </div>

                    <h3>
                        ${a.title}
                    </h3>

                    <p>
                        ${a.description}
                    </p>

                    <span class="achievement-status">
                        ${
                            a.unlocked
                                ? "UNLOCKED"
                                : "LOCKED"
                        }
                    </span>

                </div>
            `;

        }).join("");
}

function checkPerfectWeek() {

    if (!state.habits.length) return false;

    const today =
        new Date();

    const day =
        today.getDay();

    const mondayOffset =
        day === 0 ? -6 : 1 - day;

    for (let i = 0; i < 7; i++) {

        const date =
            new Date(today);

        date.setDate(
            today.getDate() +
            mondayOffset +
            i
        );

        if (
            date > today
        ) {
            continue;
        }

        const dateStr =
            dateString(date);

        const allCompleted =
            state.habits
                .filter(h => h.active)
                .every(
                    h =>
                        h.completions
                            .includes(dateStr)
                );

        if (!allCompleted) {
            return false;
        }
    }

    return true;
}


/* ================= SETTINGS ================= */

function renderSettings() {

    $("#profileName").value =
        state.profile.name;

    $("#profileEmail").value =
        state.profile.email;

    $("#sidebarName").textContent =
        state.profile.name;

    applyTheme();
}


/* ================= TOAST ================= */

let toastTimer;

function showToast(message) {

    const toast =
        $("#toast");

    toast.querySelector("p")
        .textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer =
        setTimeout(() => {
            toast.classList.remove("show");
        }, 2600);
}


/* ================= EXPORT ================= */

function exportData() {

    const data =
        JSON.stringify(
            state,
            null,
            2
        );

    const blob =
        new Blob(
            [data],
            {
                type: "application/json"
            }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download =
        "habitflow-backup.json";

    a.click();

    URL.revokeObjectURL(url);

    showToast("Data exported successfully.");
}


/* ================= IMPORT ================= */

function importData(file) {

    const reader =
        new FileReader();

    reader.onload = function () {

        try {

            const imported =
                JSON.parse(reader.result);

            if (
                !imported.habits ||
                !Array.isArray(
                    imported.habits
                )
            ) {
                throw new Error();
            }

            state = imported;

            saveState();

            applyTheme();
            renderPage();

            showToast(
                "Data imported successfully."
            );

        } catch {

            showToast(
                "Invalid backup file."
            );
        }
    };

    reader.readAsText(file);
}


/* ================= EVENT LISTENERS ================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadState();

        renderDashboard();


        /* Navigation */

        $$(".nav-item")
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {
                        navigate(
                            button.dataset.page
                        );
                    }
                );

            });


        $$("[data-page-link]")
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {
                        navigate(
                            button.dataset.pageLink
                        );
                    }
                );

            });


        /* Theme */

        $("#themeBtn")
            .addEventListener(
                "click",
                toggleTheme
            );

        $("#darkToggle")
            .addEventListener(
                "change",
                toggleTheme
            );


        /* Mobile */

        $("#mobileMenu")
            .addEventListener(
                "click",
                () => {
                    $("#sidebar")
                        .classList.toggle("open");
                }
            );


        /* Add habit */

        $("#addHabitBtn")
            .addEventListener(
                "click",
                openAddModal
            );

        $("#dashboardAddBtn")
            .addEventListener(
                "click",
                openAddModal
            );


        /* Modal */

        $("#closeModal")
            .addEventListener(
                "click",
                closeModal
            );

        $("#cancelModal")
            .addEventListener(
                "click",
                closeModal
            );

        $("#habitForm")
            .addEventListener(
                "submit",
                saveHabit
            );


        $("#modalOverlay")
            .addEventListener(
                "click",
                event => {

                    if (
                        event.target ===
                        $("#modalOverlay")
                    ) {
                        closeModal();
                    }

                }
            );


        /* Search */

        $("#habitSearch")
            .addEventListener(
                "input",
                renderHabits
            );


        /* Filters */

        $$(".filter")
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        $$(".filter")
                            .forEach(b =>
                                b.classList.remove(
                                    "active"
                                )
                            );

                        button.classList.add(
                            "active"
                        );

                        currentFilter =
                            button.dataset.filter;

                        renderHabits();
                    }
                );

            });


        /* Calendar */

        $("#prevMonth")
            .addEventListener(
                "click",
                () => {

                    calendarDate.setMonth(
                        calendarDate.getMonth() - 1
                    );

                    renderCalendar();
                }
            );

        $("#nextMonth")
            .addEventListener(
                "click",
                () => {

                    calendarDate.setMonth(
                        calendarDate.getMonth() + 1
                    );

                    renderCalendar();
                }
            );


        /* Quote */

        const quotes = [

            {
                text: "Success is the sum of small efforts, repeated day in and day out.",
                author: "Robert Collier"
            },

            {
                text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
                author: "Will Durant"
            },

            {
                text: "Motivation gets you started. Habit keeps you going.",
                author: "Jim Ryun"
            },

            {
                text: "Your future is created by what you do today, not tomorrow.",
                author: "Robert Kiyosaki"
            }

        ];

        $("#newQuoteBtn")
            .addEventListener(
                "click",
                () => {

                    const quote =
                        quotes[
                            Math.floor(
                                Math.random() *
                                quotes.length
                            )
                        ];

                    $("#quoteText")
                        .textContent =
                        quote.text;

                    $("#quoteText")
                        .nextElementSibling
                        .textContent =
                        `— ${quote.author}`;
                }
            );


        /* Profile */

        $("#saveProfile")
            .addEventListener(
                "click",
                () => {

                    state.profile.name =
                        $("#profileName")
                            .value
                            .trim() ||
                        "Vaibhav";

                    state.profile.email =
                        $("#profileEmail")
                            .value
                            .trim();

                    saveState();

                    $("#sidebarName")
                        .textContent =
                        state.profile.name;

                    showToast(
                        "Profile saved successfully."
                    );
                }
            );


        /* Export */

        $("#exportData")
            .addEventListener(
                "click",
                exportData
            );


        /* Import */

        $("#importDataBtn")
            .addEventListener(
                "click",
                () => {
                    $("#importData").click();
                }
            );

        $("#importData")
            .addEventListener(
                "change",
                event => {

                    const file =
                        event.target.files[0];

                    if (file) {
                        importData(file);
                    }

                    event.target.value = "";
                }
            );


        /* Reset */

        $("#resetData")
            .addEventListener(
                "click",
                () => {

                    const confirmed =
                        confirm(
                            "Delete ALL HabitFlow data?\n\nThis cannot be undone."
                        );

                    if (!confirmed) return;

                    localStorage.removeItem(
                        STORAGE_KEY
                    );

                    createDemoData();

                    loadState();
                    navigate("dashboard");

                    showToast(
                        "Data has been reset."
                    );
                }
            );

    }
);