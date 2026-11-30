import type { Request, Response, NextFunction } from "express";
import Project from "../models/project.model.js";
import Task from "../models/task.model.js";

export const getDashboardStats = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const [
            totalProjects,
            totalTasks,
            completedTasks,
            pendingTasks,
        ] = await Promise.all([
            Project.countDocuments(),
            Task.countDocuments(),
            Task.countDocuments({ status: "completed" }),
            Task.countDocuments({
                status: { $in: ["todo", "in_progress"] },
            }),
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalProjects,
                totalTasks,
                completedTasks,
                pendingTasks,
            },
        });
    } catch (error) {
        next(error);
    }
};