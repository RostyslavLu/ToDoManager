import React from "react";
import {
    DndContext,
    PointerSensor,
    useSensor,
    useSensors,
    closestCorners,
} from "@dnd-kit/core";
import Column from "./Column";
import api from "../api/api";

export default function Board({ columns, tasks, setTasks }) {
    const sensors = useSensors(useSensor(PointerSensor));

    function findColumn(taskId) {
        return Object.keys(tasks).find((colId) =>
            tasks[colId].some((t) => t.id === taskId)
        );
    }

    async function onDragEnd(event) {
        const { active, over } = event;
        if (!over) return;

        const taskId = Number(active.id);
        const fromColumn = findColumn(taskId);
        const toColumn = String(over.id);

        if (fromColumn === toColumn) return;

        const moved = tasks[fromColumn].find((t) => t.id === taskId);

        setTasks({
            ...tasks,
            [fromColumn]: tasks[fromColumn].filter((t) => t.id !== taskId),
            [toColumn]: [...tasks[toColumn], moved],
        });

        await api.put("/tasks/move", {
            id: taskId,
            column_id: toColumn,
            position: tasks[toColumn].length,
        });
    }

    async function addTask(columnId, title, description) {
        const position = (tasks[columnId]?.length || 0);
        const res = await api.post("/tasks", {
            column_id: columnId,
            title,
            description,
            position,
        });
        const created = res.data;
        setTasks({
            ...tasks,
            [columnId]: [...(tasks[columnId] || []), created],
        });
        return created;
    }

    return React.createElement(
        DndContext,
        {
            sensors,
            collisionDetection: closestCorners,
            onDragEnd,
        },
        React.createElement(
            "div",
            { className: "board" },
            columns.map((col) =>
                React.createElement(Column, {
                    key: col.id,
                    column: col,
                    tasks: tasks[col.id] || [],
                    onAddTask: addTask,
                })
            )
        )
    );
}
