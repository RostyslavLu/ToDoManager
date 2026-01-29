import React, { useEffect, useState } from "react";
import api from "../api/api";
import TaskCard from "./TaskCard";

export default function Home() {
    const [projects, setProjects] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [query, setQuery] = useState("");
    const [hideDone, setHideDone] = useState(false);

    useEffect(() => {
        // Load projects list
        (async () => {
            try {
                const res = await api.get("/projects");
                setProjects(res.data);
                if (res.data.length > 0) {
                    setSelectedProjectId(res.data[0].id);
                }
            } catch (e) {
                console.error("Failed to load projects:", e);
            }
        })();
    }, []);

    useEffect(() => {
        // Load tasks when a project is selected
        (async () => {
            if (!selectedProjectId) return;
            try {
                const res = await api.get(`/tasks`, { params: { projectId: selectedProjectId } });
                setTasks(res.data);
            } catch (e) {
                console.error("Failed to load tasks:", e);
                setTasks([]);
            }
        })();
    }, [selectedProjectId]);

    function handleSelectProject(id) {
        if (id === selectedProjectId) return;
        setSelectedProjectId(id);
    }

    return React.createElement(
        "div",
        { style: { display: "flex", gap: "1rem" } },
        // Sidebar: Projects list
        React.createElement(
            "aside",
            {
                style: {
                    width: "280px",
                    borderRight: "1px solid #ddd",
                    paddingRight: "1rem",
                },
            },
            React.createElement("h2", null, "Projects"),
            React.createElement(
                "ul",
                { style: { listStyle: "none", padding: 0, margin: 0 } },
                projects.map((p) =>
                    React.createElement(
                        "li",
                        {
                            key: p.id,
                            onClick: () => handleSelectProject(p.id),
                            style: {
                                cursor: "pointer",
                                padding: "0.5rem 0",
                                fontWeight: p.id === selectedProjectId ? "bold" : "normal",
                            },
                            title: p.name,
                        },
                        p.name
                    )
                )
            )
        ),
        // Main: Tasks grouped by status
        React.createElement(
            "main",
            { style: { flex: 1 } },
            selectedProjectId
                ? React.createElement(
                    React.Fragment,
                    null,
                    // Filters
                    React.createElement(
                        "div",
                        { className: "filters" },
                        React.createElement("input", {
                            type: "search",
                            placeholder: "Search tasks...",
                            value: query,
                            onChange: (e) => setQuery(e.target.value),                            
                        }),
                        React.createElement(
                            "label",
                            { style: { display: "flex", alignItems: "center", gap: "0.25rem" } },
                            React.createElement("input", {
                                type: "checkbox",
                                checked: hideDone,
                                onChange: (e) => setHideDone(e.target.checked),
                            }),
                            "Hide done"
                        )
                    ),
                    // Add Task form
                    React.createElement(
                        "form",
                        {
                            onSubmit: async (e) => {
                                e.preventDefault();
                                const titleEl = e.currentTarget.querySelector("input[name=title]");
                                const descEl = e.currentTarget.querySelector("textarea[name=description]");
                                const statusEl = e.currentTarget.querySelector("select[name=status]");
                                const title = (titleEl?.value || "").trim();
                                const description = descEl?.value || "";
                                const status = statusEl?.value || "todo";
                                if (!title) return;
                                try {
                                    const res = await api.post("/tasks", {
                                        project_id: selectedProjectId,
                                        title,
                                        description,
                                        status,
                                    });
                                    const created = res.data;
                                    setTasks((prev) => [...prev, created]);
                                    titleEl.value = "";
                                    descEl.value = "";
                                    statusEl.value = "todo";
                                } catch (err) {
                                    console.error("Failed to add task:", err);
                                }
                            },
                            style: { marginBottom: "1rem" },
                        },
                        React.createElement("label", { htmlFor: "newTaskTitle" }, "Add Task"),
                        React.createElement(
                            "div",
                            { style: { display: "grid", gridTemplateColumns: "1fr", gap: "0.5rem", marginTop: "0.5rem" } },
                            React.createElement("input", {
                                id: "newTaskTitle",
                                name: "title",
                                type: "text",
                                placeholder: "Task title",
                            }),
                            React.createElement("textarea", {
                                name: "description",
                                rows: 2,
                                placeholder: "Description (optional)",
                            }),
                            React.createElement(
                                "div",
                                { style: { display: "flex", gap: "0.5rem", alignItems: "center" } },
                                React.createElement("label", null, "Status"),
                                React.createElement(
                                    "select",
                                    { name: "status", defaultValue: "todo" },
                                    React.createElement("option", { value: "todo" }, "Todo"),
                                    React.createElement("option", { value: "in_progress" }, "In Progress"),
                                    React.createElement("option", { value: "done" }, "Done")
                                ),
                                React.createElement(
                                    "button",
                                    { type: "submit" },
                                    "Add"
                                )
                            )
                        )
                    ),
                    // Lists by status
                    [
                        { key: "todo", title: "Todo" },
                        { key: "in_progress", title: "In Progress" },
                        { key: "done", title: "Done" },
                    ].map(({ key, title }) =>
                        React.createElement(
                            "section",
                            { key, style: { marginBottom: "1rem" } },
                            React.createElement("h3", null, title),
                            React.createElement(
                                "div",
                                { style: { display: "grid", gap: "0.5rem" } },
                                tasks
                                    .filter((t) => t.status === key)
                                    .filter((t) =>
                                        query
                                            ? (t.title?.toLowerCase().includes(query.toLowerCase()) ||
                                                t.description?.toLowerCase().includes(query.toLowerCase()))
                                            : true
                                    )
                                    .filter((t) => (hideDone ? t.status !== "done" : true))
                                    .map((task) =>
                                        React.createElement(TaskCard, {
                                            key: task.id,
                                            task,
                                            onUpdated: (updated) => {
                                                setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
                                            },
                                        })
                                    )
                            )
                        )
                    )
                )
                : React.createElement("p", null, "Select a project to view tasks")
        )
    );
}
