import mongoose, { Schema, Document } from "mongoose";

export type ProjectStatus =
  | "todo"
  | "in_progress"
  | "completed";

export interface IProject extends Document {
  name: string;
  description: string;
  startDate: Date;
  deadline: Date;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      minlength: [3, "Project name must be at least 3 characters"],
      maxlength: [100, "Project name cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },

    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },

    deadline: {
      type: Date,
      required: [true, "Deadline is required"],
    },

    status: {
      type: String,
      enum: {
        values: ["todo", "in_progress", "completed"],
        message: "Invalid project status",
      },
      default: "todo",
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.pre("validate", function () {
  if (
    this.startDate &&
    this.deadline &&
    this.deadline < this.startDate
  ) {
    this.invalidate(
      "deadline",
      "Deadline cannot be earlier than start date"
    );
  }
});

const Project = mongoose.model<IProject>(
  "Project",
  projectSchema
);

export default Project;
