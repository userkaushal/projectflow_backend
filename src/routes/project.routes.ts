import { Router } from "express";

import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";

const router = Router();

// GET all projects / CREATE project
router.route("/")
  .get(getProjects)
  .post(createProject);

// GET / UPDATE / DELETE individual project
router.route("/:id")
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

export default router;
