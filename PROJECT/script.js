let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
    const input = document.getElementById("taskInput");
    const priority = document.getElementById("priority").value;
    const dueDate = document.getElementById("dueDate").value;

    const name = input.value.trim();

    if (!name) {
        alert("Please enter a task!");
        return;
    }

    const task = {
        id: Date.now().toString(),
        name: name,
        priority: priority,
        dueDate: dueDate,
        completed: false,
        createdAt: Date.now()
    };

    tasks.push(task);

    saveTasks();
    renderTasks();

    input.value = "";
    document.getElementById("dueDate").value = "";
}

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }
        return task;
    });

    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const updatedName = prompt("Edit your task:", task.name);

    if (updatedName === null) return;

    if (updatedName.trim() === "") {
        alert("Task name cannot be empty!");
        return;
    }

    task.name = updatedName.trim();

    saveTasks();
    renderTasks();
}

function renderTasks() {
    const list = document.getElementById("taskList");

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const filter = document.getElementById("filter").value;
    const sort = document.getElementById("sort").value;

    let filteredTasks = tasks.filter(task => {
        const matchesSearch = task.name.toLowerCase().includes(search);

        const matchesFilter =
            filter === "All" ||
            (filter === "Pending" && !task.completed) ||
            (filter === "Completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    if (sort === "newest") {
        filteredTasks.sort((a, b) => b.createdAt - a.createdAt);
    } else if (sort === "oldest") {
        filteredTasks.sort((a, b) => a.createdAt - b.createdAt);
    } else if (sort === "priority") {
        const order = { High: 1, Medium: 2, Low: 3 };
        filteredTasks.sort((a, b) =>
            order[a.priority] - order[b.priority]
        );
    }

    list.innerHTML = "";

    if (filteredTasks.length === 0) {
        list.innerHTML = '<div class="empty">No tasks found. Add a new task!</div>';
    }

    filteredTasks.forEach(task => {
        const item = document.createElement("div");

        item.className = "task-item" +
            (task.completed ? " completed" : "");

        const info = document.createElement("div");
        info.className = "task-info";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const details = document.createElement("div");

        const name = document.createElement("div");
        name.className = "task-name";
        name.textContent = task.name;

        const meta = document.createElement("div");
        meta.className = "task-meta";
        meta.textContent = task.dueDate
            ? "Due: " + task.dueDate
            : "No deadline set";

        details.appendChild(name);
        details.appendChild(meta);

        info.appendChild(checkbox);
        info.appendChild(details);

        const badge = document.createElement("span");
        badge.className = "priority " + task.priority;
        badge.textContent = task.priority;

        const actions = document.createElement("div");
        actions.className = "actions";

        const editBtn = document.createElement("button");
        editBtn.className = "edit";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        item.appendChild(info);
        item.appendChild(badge);
        item.appendChild(actions);

        list.appendChild(item);
    });

    updateStats();
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("progress").textContent = percentage + "%";
}

// Enter key support
document.getElementById("taskInput").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

// Load saved tasks
renderTasks();