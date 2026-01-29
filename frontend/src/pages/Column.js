import React, { useState } from "react";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import TaskCard from "./TaskCard";

export default function Column({ column, tasks, onAddTask }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleAddTask(e) {
        e.preventDefault();
        const t = title.trim();
        if (!t) return;
        setSubmitting(true);
        try {
            await onAddTask?.(column.id, t, description.trim());
            setTitle("");
            setDescription("");
        } catch (err) {
            console.error("Failed to add task:", err);
        } finally {
            setSubmitting(false);
        }
    }
    return React.createElement(
        "div",
        { className: "column", id: column.id },
        React.createElement("h3", null, column.title),
        // Add Task form
        React.createElement(
            "form",
            { onSubmit: handleAddTask, style: { marginBottom: "0.5rem" } },
            React.createElement("input", {
                type: "text",
                placeholder: "Task title",
                value: title,
                onChange: (e) => setTitle(e.target.value),
                style: { width: "100%", marginBottom: "0.25rem" },
            }),
            React.createElement("textarea", {
                placeholder: "Description (optional)",
                value: description,
                onChange: (e) => setDescription(e.target.value),
                rows: 2,
                style: { width: "100%", marginBottom: "0.25rem" },
            }),
            React.createElement(
                "button",
                { type: "submit", disabled: submitting },
                submitting ? "Adding..." : "Add Task"
            )
        ),
        React.createElement(
            SortableContext,
            {
                items: tasks.map((t) => t.id),
                strategy: verticalListSortingStrategy,
            },
            tasks.map((task) =>
                React.createElement(TaskCard, {
                    key: task.id,
                    task,
                })
            )
        )
    );
}
