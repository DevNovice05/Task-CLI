import {
    createTask,
    updateTask,
    changeTaskStatus,
    deleteTask
} from './task.ts';

import type { Task } from './task.ts';
import { saveTasks, loadTasks } from './storage.ts';

type Status = 'todo' | 'in-progress' | 'done';

const STATUSES: Status[] = ['todo', 'in-progress', 'done'];

const args = process.argv.slice(2);
const command = args[0];

function printHelp(): void {
    console.log(`
Usage:
  task-cli add "description"
  task-cli update <id> "description"
  task-cli delete <id>
  task-cli mark-in-progress <id>
  task-cli mark-done <id>
  task-cli list [todo|in-progress|done]
`);
}

function parseId(value: string | undefined): number {
    if (!value || !/^[1-9]\d*$/.test(value)) {
        throw new Error('Invalid task ID. Expected a positive integer.');
    }

    const id = Number(value);

    if (!Number.isSafeInteger(id)) {
        throw new Error('Task ID is outside the safe integer range.');
    }

    return id;
}

function main(): void {
    const tasks: Task[] = loadTasks();

    switch (command) {
        case 'add': {
            const description = args.slice(1).join(' ').trim();

            if (!description) {
                throw new Error('Task description is required.');
            }

            const maxId = tasks.reduce(
                (max, task) => Math.max(max, task.id),
                0
            );

            if (maxId >= Number.MAX_SAFE_INTEGER) {
                throw new Error('No more task IDs available.');
            }

            const newTask = createTask(description, maxId + 1);

            tasks.push(newTask);
            saveTasks(tasks);

            console.log(`Task added successfully (ID: ${newTask.id})`);
            break;
        }

        case 'update': {
            const id = parseId(args[1]);
            const description = args.slice(2).join(' ').trim();

            if (!description) {
                throw new Error('Task description is required.');
            }

            const task = tasks.find(task => task.id === id);

            if (!task) {
                throw new Error(`Task with ID ${id} not found.`);
            }

            const updatedTask = updateTask(task, description);

            if (!updatedTask) {
                throw new Error('Task update failed.');
            }

            const updatedTasks = tasks.map(task =>
                task.id === id ? updatedTask : task
            );

            saveTasks(updatedTasks);

            console.log(`Task ${id} updated successfully.`);
            break;
        }

        case 'delete': {
            const id = parseId(args[1]);

            const updatedTasks = deleteTask(tasks, id);

            saveTasks(updatedTasks);

            console.log(`Task ${id} deleted successfully.`);
            break;
        }

        case 'mark-in-progress':
        case 'mark-done': {
            const id = parseId(args[1]);

            const task = tasks.find(task => task.id === id);

            if (!task) {
                throw new Error(`Task with ID ${id} not found.`);
            }

            const status: Status =
                command === 'mark-done' ? 'done' : 'in-progress';

            if (task.status === status) {
                console.log(`Task ${id} is already ${status}.`);
                break;
            }

            const updatedTask = changeTaskStatus(task, status);

            const updatedTasks = tasks.map(task =>
                task.id === id ? updatedTask : task
            );

            saveTasks(updatedTasks);

            console.log(`Task ${id} marked as ${status}.`);
            break;
        }

        case 'list': {
            const status = args[1];

            if (args.length > 2) {
                throw new Error('Too many arguments for list command.');
            }

            if (status && !STATUSES.includes(status as Status)) {
                throw new Error(
                    `Invalid status. Allowed values: ${STATUSES.join(', ')}`
                );
            }

            const filteredTasks = status
                ? tasks.filter(task => task.status === status)
                : tasks;

            if (filteredTasks.length === 0) {
                console.log('No tasks found.');
                break;
            }

            console.table(filteredTasks);
            break;
        }

        case '--help':
        case '-h':
        case undefined:
            printHelp();
            break;

        default:
            throw new Error(`Unknown command: ${command}`);
    }
}

try {
    main();
} catch (error) {
    console.error(
        `Error: ${error instanceof Error ? error.message : String(error)}`
    );

    process.exitCode = 1;
}
