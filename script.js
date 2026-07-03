const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

displayTasks();

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const company = document.getElementById("company").value.trim();
    const category = document.getElementById("category").value;
    const deadline = document.getElementById("deadline").value;
    const priority = document.getElementById("priority").value;

    if (
        company === "" ||
        category === "" ||
        deadline === "" ||
        priority === ""
    ) {
        alert("Please fill all fields.");
        return;
    }

    const task = {
        id: Date.now(),
        company: company,
        category: category,
        deadline: deadline,
        priority: priority,
        completed: false
    };

    tasks.push(task);

    saveTasks();
    displayTasks();
    taskForm.reset();
});

function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach(function (task) {
        const taskCard = document.createElement("div");

        taskCard.classList.add("task-card");

        taskCard.innerHTML = `
            <h3>${task.company}</h3>
            <p><strong>Category:</strong> ${task.category}</p>
            <p><strong>Deadline:</strong> ${task.deadline}</p>
            <p><strong>Priority:</strong> ${task.priority}</p>
            <p><strong>Status:</strong> ${task.completed ? "Completed" : "Pending"}</p>

            <div class="task-buttons">
                <button
                    class="complete-btn"
                    onclick="toggleComplete(${task.id})">
                    ${task.completed ? "Undo" : "Complete"}
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(taskCard);
    });

    updateDashboard();
}

function toggleComplete(id) {
    tasks = tasks.map(function (task) {
        if (task.id === id) {
            task.completed = !task.completed;
        }
        return task;
    });

    saveTasks();
    displayTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });

    saveTasks();
    displayTasks();
}

function updateDashboard() {
    const total = tasks.length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}

function saveTasks() {
    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}