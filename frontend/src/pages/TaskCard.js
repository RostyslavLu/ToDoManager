import React from "react";
import api from "../api/api";

export default function TaskCard({ task, onUpdated }) {
    async function handleStatusChange(e) {
        const status = e.target.value;
        try {
            const res = await api.put(`/tasks/${task.id}`, { status });
            onUpdated?.(res.data);
        } catch (err) {
            console.error("Failed to update status:", err);
        }
    }

    return React.createElement(
        "div",
        { className: "task", style: { border: "1px solid #ddd", padding: "0.5rem", borderRadius: 6 } },
        React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", gap: "0.5rem" } },
            React.createElement("input", {
                type: "checkbox",
                checked: task.status === "done",
                onChange: async (e) => {
                    const next = e.target.checked ? "done" : "todo";
                    try {
                        const res = await api.put(`/tasks/${task.id}`, { status: next });
                        onUpdated?.(res.data);
                    } catch (err) {
                        console.error("Failed to toggle done:", err);
                    }
                },
                title: "Mark as done",
            }),
            React.createElement("strong", null, task.title)
        ),
        React.createElement("p", null, task.description),
        React.createElement(
            "label",
            { style: { display: "block", marginTop: "0.25rem" } },
            "Status:",
            React.createElement(
                "select",
                { value: task.status, onChange: handleStatusChange, style: { marginLeft: "0.5rem" } },
                React.createElement("option", { value: "todo" }, "Todo"),
                React.createElement("option", { value: "in_progress" }, "In Progress"),
                React.createElement("option", { value: "done" }, "Done")
            )
        )
    );
}
