import { readFileSync, writeFileSync } from 'node:fs';
import type { Task } from './task';

const FILE = 'tasks.json';

function saveTasks(tasks: Task[]): void {
    writeFileSync(FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

function loadTasks(): Task[] {
    let json: string;
    try {
        json = readFileSync(FILE, 'utf-8');
    } catch (error) {
        console.error('Error reading tasks.json:', error);
        return [];
    }
    const data : unknown = JSON.parse(json);
    if (!Array.isArray(data)) {
        console.error('Invalid data format in tasks.json');
        return [];
    }
    return data as Task[];
}

export { saveTasks, loadTasks };