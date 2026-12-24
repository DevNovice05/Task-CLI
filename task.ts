const STATUSES = ["todo", "in-progress", "done"] as const;
type Status = (typeof STATUSES)[number];

type Task = {
    id : number,
    description : string,
    status : Status,
    createdAt : string,
    updatedAt : string
}

function createTask(description: string, id :number): Task {
    const cleanDescription = description.trim();
    if (cleanDescription === "") {
        throw new Error("Description cannot be empty");
    }
    const now = new Date().toISOString();
    const task: Task = {
        id: id,
        description: cleanDescription,
        status: "todo",
        createdAt: now,
        updatedAt: now
    };
    return task;
}

function updateTask(task: Task,description: string): Task{
    if (description.trim() === "") {
        throw new Error("Description cannot be empty");
    }
    const cleanDescription = description.trim();
    return {
        ...task,
        description: cleanDescription,
        updatedAt: new Date().toISOString()
    };
}

function changeTaskStatus(task: Task, status: Status): Task {
    if (!STATUSES.includes(status)) {
        throw new Error(`Invalid status: ${status}`);
    }
    return {
        ...task,
        status: status,
        updatedAt: new Date().toISOString()
    };
}

function deleteTask(tasks: Task[], id: number): Task[] {
    const updatedTasks = tasks.filter(task => task.id !== id);

    if (updatedTasks.length === tasks.length) {
        throw new Error(`Task ${id} not found`);
    }

    return updatedTasks;
}

export { type Task, createTask, updateTask, changeTaskStatus , deleteTask, STATUSES, type Status };