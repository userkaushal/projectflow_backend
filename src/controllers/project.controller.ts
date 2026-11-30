import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Project from "../models/project.model.js";
import Task from "../models/task.model.js";

const asyncHandler = (
  fn: (
    req: Request,
    res: Response,
    next: NextFunction
  ) => Promise<void>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
};

// create
export const createProject = asyncHandler(
  async (req, res) => {
    const { name, description, startDate, deadline, status } =
      req.body;

    const project = await Project.create({
      name,
      description,
      startDate,
      deadline,
      status,
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  }
);

// GET ALL PROJECTS
export const getProjects = asyncHandler(
  async (req, res) => {
    const { search, status } = req.query;

    const filter: Record<string, unknown> = {};

    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.name = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    if (typeof status === "string" && status !== "all") {
      filter.status = status;
    }

    const projects = await Project.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  }
);

// GET SINGLE PROJECT
export const getProjectById = asyncHandler(
  async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    const project = await Project.findById(id);

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  }
);

// UPDATE PROJECT
export const updateProject = asyncHandler(
  async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    const allowedFields = [
      "name",
      "description",
      "startDate",
      "deadline",
      "status",
    ] as const;

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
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

    const project = await Project.findById(id);

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    Object.assign(project, updates);

    const updatedProject = await project.save();

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: updatedProject,
    });
  }
);

// DELETE PROJECT
export const deleteProject = asyncHandler(
  async (req, res) => {
      
      const { id } = req.params;
      
      const existingTasks = await Task.exists({ project: id });
  
        if (existingTasks) {
            res.status(400).json({
                success: false,
                message: "Cannot delete this project because it has associated tasks. Delete its tasks first.",
            });
            return;
        }
   
        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
            return;
        }

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  }
);
