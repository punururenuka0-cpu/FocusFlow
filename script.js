
// ==========================================
// FOCUSFLOW 3.0 - ADVANCED JAVASCRIPT
// ==========================================


// 1. HTML ELEMENTS

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");

const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");

const totalTasksDisplay = document.getElementById("total-tasks");
const completedTasksDisplay = document.getElementById("completed-tasks");
const progressPercentageDisplay = document.getElementById("progress-percentage");

const taskProgress = document.getElementById("task-progress");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");

const analyticsPercentage = document.getElementById("analytics-percentage");
const analyticsBar = document.getElementById("analytics-bar");
const analyticsMessage = document.getElementById("analytics-message");


// 2. DATE HELPERS

function getDateKey(date = new Date()) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function getLastSevenDays() {

    const days = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setHours(12, 0, 0, 0);
        date.setDate(date.getDate() - i);

        days.push(date);

    }

    return days;
}



// 3. LOCAL STORAGE

function loadTasks() {

    try {

        const savedTasks = localStorage.getItem("focusflow_tasks");

        if (savedTasks !== null) {

            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {

                return parsedTasks
                    .filter(task =>
                        task &&
                        typeof task.id === "number" &&
                        typeof task.name === "string" &&
                        typeof task.completed === "boolean"
                    )
                    .map(task => ({

                        id: task.id,

                        name: task.name,

                        category: task.category || "Other",

                        priority: ["High", "Medium", "Low"].includes(task.priority)
                            ? task.priority
                            : "Medium",

                        completed: task.completed,

                        createdAt: task.createdAt || new Date().toISOString(),

                        completedAt: task.completed
                            ? (task.completedAt || null)
                            : null

                    }));

            }

        }

    } catch (error) {

        console.error("Could not load tasks:", error);

    }


    return [
        {
            id: 1,
            name: "Complete HTML practice",
            category: "Coding",
            priority: "High",
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        },
        {
            id: 2,
            name: "Learn CSS Flexbox",
            category: "Study",
            priority: "Medium",
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        },
        {
            id: 3,
            name: "Practice JavaScript",
            category: "Coding",
            priority: "High",
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        },
        {
            id: 4,
            name: "Revise DBMS notes",
            category: "Study",
            priority: "Low",
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        }
    ];

}


let tasks = loadTasks();

let currentFilter = "all";


function saveTasks() {

    try {

        localStorage.setItem(
            "focusflow_tasks",
            JSON.stringify(tasks)
        );

    } catch (error) {

        console.error("Could not save tasks:", error);

        alert("Your browser could not save the tasks.");

    }

}



// 4. DISPLAY TASKS

function renderTasks() {

    taskList.innerHTML = "";


    const filteredTasks = tasks.filter(function(task) {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;

    });


    filteredTasks.forEach(function(task) {

        const taskItem = document.createElement("div");

        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }


        // Checkbox

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            "Complete " + task.name
        );


        checkbox.addEventListener("change", function() {

            task.completed = checkbox.checked;

            task.completedAt = task.completed
                ? new Date().toISOString()
                : null;

            saveTasks();
            renderTasks();

        });


        // Task details

        const details = document.createElement("div");

        details.className = "task-details";


        const name = document.createElement("p");

        name.className = "task-name";
        name.textContent = task.name;


        const meta = document.createElement("div");

        meta.className = "task-meta";


        const category = document.createElement("span");

        category.className = "task-category";
        category.textContent = task.category;


        const priority = document.createElement("span");

        priority.className = "priority " + task.priority;
        priority.textContent = task.priority + " Priority";


        meta.append(category, priority);

        details.append(name, meta);


        // Task action buttons

        const actions = document.createElement("div");

        actions.className = "task-actions";


        // Edit

        const editButton = document.createElement("button");

        editButton.className = "action-btn";
        editButton.textContent = "✏️";
        editButton.title = "Edit task";


        editButton.addEventListener("click", function() {

            const updatedName = prompt(
                "Enter your updated task:",
                task.name
            );

            if (updatedName === null) {
                return;
            }

            if (updatedName.trim() === "") {
                alert("Task name cannot be empty.");
                return;
            }

            task.name = updatedName.trim();

            saveTasks();
            renderTasks();

        });


        // Delete

        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn";
        deleteButton.textContent = "🗑️";
        deleteButton.title = "Delete task";


        deleteButton.addEventListener("click", function() {

            if (!confirm("Are you sure you want to delete this task?")) {
                return;
            }

            tasks = tasks.filter(function(item) {

                return item.id !== task.id;

            });

            saveTasks();
            renderTasks();

        });


        actions.append(editButton, deleteButton);

        taskItem.append(checkbox, details, actions);

        taskList.appendChild(taskItem);

    });


    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";


    updateProgress();

}



// 5. ADD NEW TASK

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();


    if (taskName === "") {

        alert("Please enter a task.");

        return;

    }


    const newTask = {

        id: Date.now(),

        name: taskName,

        category: taskCategory.value,

        priority: taskPriority.value,

        completed: false,

        createdAt: new Date().toISOString(),

        completedAt: null

    };


    tasks.push(newTask);

    saveTasks();

    currentFilter = "all";

    updateFilterButtons();

    renderTasks();

    taskForm.reset();

    taskInput.focus();

});



// 6. FILTER TASKS

const filterButtons = document.querySelectorAll(".filter-btn");


function updateFilterButtons() {

    filterButtons.forEach(function(button) {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

}


filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        updateFilterButtons();

        renderTasks();

    });

});



// 7. PRODUCTIVITY STATISTICS

function updateProgress() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {

        return task.completed;

    }).length;


    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    totalTasksDisplay.textContent = total;

    completedTasksDisplay.textContent = completed;

    progressPercentageDisplay.textContent = percentage + "%";


    taskProgress.textContent =
        completed + " of " + total + " tasks completed";

    progressText.textContent = percentage + "%";

    progressBar.style.width = percentage + "%";


    analyticsPercentage.textContent = percentage + "%";

    analyticsBar.style.width = percentage + "%";


    if (total === 0) {

        analyticsMessage.textContent =
            "Add your first task to start tracking progress!";

    } else if (percentage === 100) {

        analyticsMessage.textContent =
            "Amazing! You completed all your tasks today! 🎉";

    } else if (percentage >= 50) {

        analyticsMessage.textContent =
            "Great work! You're making wonderful progress. 💜";

    } else {

        analyticsMessage.textContent =
            "Keep going! Every completed task counts. 🌱";

    }


    renderWeeklyChart();

}



// 8. WEEKLY PRODUCTIVITY CHART

function renderWeeklyChart() {

    const chart = document.getElementById("weekly-chart");

    chart.innerHTML = "";


    const days = getLastSevenDays();


    const dailyCounts = days.map(function(date) {

        const dateKey = getDateKey(date);

        return tasks.filter(function(task) {

            if (!task.completed || !task.completedAt) {
                return false;
            }

            const completedDate = new Date(task.completedAt);

            return !isNaN(completedDate.getTime()) &&
                getDateKey(completedDate) === dateKey;

        }).length;

    });


    const maximum = Math.max(1, ...dailyCounts);


    days.forEach(function(date, index) {

        const count = dailyCounts[index];

        const height = (count / maximum) * 100;

        const column = document.createElement("div");

        column.className = "chart-column";


        if (index === 6) {
            column.classList.add("today");
        }


        const value = document.createElement("span");

        value.className = "chart-value";
        value.textContent = count;


        const barArea = document.createElement("div");

        barArea.className = "chart-bar-area";


        const bar = document.createElement("div");

        bar.className = "chart-bar";

        bar.style.height = Math.max(height, 3) + "%";


        const dayLabel = document.createElement("span");

        dayLabel.className = "chart-day";

        dayLabel.textContent =
            date.toLocaleDateString("en-IN", {
                weekday: "short"
            });


        barArea.appendChild(bar);

        column.append(value, barArea, dayLabel);

        chart.appendChild(column);

    });


    // Weekly total

    const weeklyTotal = dailyCounts.reduce(function(sum, value) {

        return sum + value;

    }, 0);


    document.getElementById("weekly-total").textContent =
        weeklyTotal;


    // Best day

    const bestIndex = dailyCounts.indexOf(maximum);

    const bestDay = document.getElementById("best-day");


    if (weeklyTotal === 0) {

        bestDay.textContent = "--";

    } else {

        bestDay.textContent =
            days[bestIndex].toLocaleDateString("en-IN", {
                weekday: "short"
            });

    }

}



// 9. DYNAMIC GREETING

function updateDateAndGreeting() {

    const now = new Date();

    const hour = now.getHours();

    let greeting;


    if (hour < 12) {

        greeting = "Good morning! ☀️";

    } else if (hour < 17) {

        greeting = "Good afternoon! 🌤️";

    } else {

        greeting = "Good evening! 🌙";

    }


    document.getElementById("greeting").textContent = greeting;


    const formattedDate = now.toLocaleDateString("en-IN", {

        weekday: "long",

        day: "numeric",

        month: "long",

        year: "numeric"

    });


    document.getElementById("current-date").textContent =
        formattedDate;

}



// 10. DARK MODE

const themeButton = document.getElementById("theme-toggle");


let savedTheme = localStorage.getItem("focusflow_theme") || "light";


function applyTheme(theme) {

    document.body.classList.toggle("dark", theme === "dark");

    themeButton.textContent =
        theme === "dark" ? "☀️" : "🌙";

    themeButton.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );

}


applyTheme(savedTheme);


themeButton.addEventListener("click", function() {

    savedTheme = document.body.classList.contains("dark")
        ? "light"
        : "dark";

    localStorage.setItem("focusflow_theme", savedTheme);

    applyTheme(savedTheme);

});



// 11. POMODORO TIMER

let selectedMinutes = 25;

let timeLeft = selectedMinutes * 60;

let timerInterval = null;

let currentMode = "focus";


const timerDisplay = document.getElementById("timer");

const timerStatus = document.getElementById("timer-status");

const startButton = document.getElementById("start-btn");

const pauseButton = document.getElementById("pause-btn");

const resetButton = document.getElementById("reset-btn");

const modeButtons = document.querySelectorAll(".mode-btn");


// Display timer

function displayTime() {

    const minutes = Math.floor(timeLeft / 60);

    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

}


// Stop timer

function stopTimer() {

    clearInterval(timerInterval);

    timerInterval = null;

}


// 12. SOUND NOTIFICATION

function playNotificationSound() {

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
        return;
    }

    const audioContext = new AudioContextClass();


    if (audioContext.state === "suspended") {
        audioContext.resume();
    }


    const frequencies = [523.25, 659.25, 783.99];


    frequencies.forEach(function(frequency, index) {

        const oscillator = audioContext.createOscillator();

        const gain = audioContext.createGain();

        oscillator.type = "sine";

        oscillator.frequency.value = frequency;

        oscillator.connect(gain);

        gain.connect(audioContext.destination);


        const start = audioContext.currentTime + index * 0.22;

        gain.gain.setValueAtTime(0.0001, start);

        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.04);

        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);


        oscillator.start(start);

        oscillator.stop(start + 0.5);

    });


    setTimeout(function() {

        audioContext.close();

    }, 1800);

}



// 13. START TIMER

startButton.addEventListener("click", function() {

    if (timerInterval !== null || timeLeft <= 0) {
        return;
    }


    timerStatus.textContent =
        currentMode === "focus"
            ? "FOCUS IN PROGRESS"
            : "BREAK IN PROGRESS";


    timerInterval = setInterval(function() {

        timeLeft--;

        displayTime();


        if (timeLeft <= 0) {

            stopTimer();

            timerStatus.textContent = "SESSION COMPLETED 🎉";

            playNotificationSound();


            alert(
                currentMode === "focus"
                    ? "Amazing! Focus session completed. Time for a break! 🎉"
                    : "Break completed! Ready to focus again? 💜"
            );

        }

    }, 1000);

});



// 14. PAUSE TIMER

pauseButton.addEventListener("click", function() {

    stopTimer();

    timerStatus.textContent = "TIMER PAUSED";

});



// 15. RESET TIMER

resetButton.addEventListener("click", function() {

    stopTimer();

    timeLeft = selectedMinutes * 60;

    timerStatus.textContent = "READY TO START";

    displayTime();

});



// 16. FOCUS AND BREAK MODES

modeButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        stopTimer();

        selectedMinutes = Number(button.dataset.minutes);

        currentMode = button.dataset.mode;

        timeLeft = selectedMinutes * 60;


        modeButtons.forEach(function(item) {

            item.classList.remove("active");

        });


        button.classList.add("active");


        timerStatus.textContent =
            currentMode === "focus"
                ? "READY TO FOCUS"
                : "READY FOR A BREAK";


        displayTime();

    });

});



// 17. SIDEBAR NAVIGATION HIGHLIGHT

const navigationLinks = document.querySelectorAll(".nav-link");


navigationLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        navigationLinks.forEach(function(item) {

            item.classList.remove("active");

        });

        link.classList.add("active");

    });

});



// 18. INITIALIZE APPLICATION

renderTasks();

updateDateAndGreeting();

displayTime();


console.log("FocusFlow 3.0 loaded successfully! 💜");
