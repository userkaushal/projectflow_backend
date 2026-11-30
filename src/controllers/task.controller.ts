import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Task from "../models/task.model.js";
import Project from "../models/project.model.js";

const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// CREATE TASK
export const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    project,
    priority,
    status,
    dueDate,
  } = req.body;

  if (!project || !mongoose.isValidObjectId(project)) {
    res.status(400).json({
      success: false,
      message: "A valid project ID is required",
    });
    return;
  }

  const existingProject = await Project.findById(project);

  if (!existingProject) {
    res.status(404).json({
      success: false,
      message: "Project not found",
    });
    return;
  }

  const task = await Task.create({
    title,
    description,
    project,
    priority,
    status,
    dueDate,
  });

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: task,
  });
});

// GET ALL TASKS WITH FILTERS
export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, project } = req.query;

  const filter: Record<string, unknown> = {};

  if (typeof search === "string" && search.trim()) {
    filter.title = {
      $regex: escapeRegex(search.trim()),
      $options: "i",
    };
  }

  if (
    typeof status === "string" &&
    ["todo", "in_progress", "completed"].includes(status)
  ) {
    filter.status = status;
  }

  if (
    typeof priority === "string" &&
    ["low", "medium", "high"].includes(priority)
  ) {
    filter.priority = priority;
  }

  if (typeof project === "string" && project !== "all") {
    if (!mongoose.isValidObjectId(project)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    filter.project = project;
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// GET TASK BY ID
export const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
    return;
  }

  const task = await Task.findById(id);

  if (!task) {
    res.status(404).json({
      success: false,
      message: "Task not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

// UPDATE TASK
export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
    return;
  }

  const allowedFields = [
    "title",
    "description",
    "project",
    "priority",
    "status",
    "dueDate",
  ];

  const updates: Record<string, unknown> = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({
      success: false,
      message: "No valid fields provided for update",
    });
    return;
  }

  if (
    updates.project &&
    (typeof updates.project !== "string" ||
      !mongoose.isValidObjectId(updates.project))
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid project ID",
    });
    return;
  }

  if (updates.project) {
    const existingProject = await Project.findById(updates.project);

    if (!existingProject) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }
  }

  const task = await Task.findById(id);

  if (!task) {
    res.status(404).json({
      success: false,
      message: "Task not found",
    });
    return;
  }

  Object.assign(task, updates);
  await task.save();

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: task,
  });
});

// DELETE TASK
export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
    return;
  }

  const task = await Task.findByIdAndDelete(id);

  if (!task) {
    res.status(404).json({
      success: false,
      message: "Task not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
});
