import Project from "../models/Project.js";
import { logActivity } from "../utils/logger.js";
import { deleteFile } from "../utils/storage.js";

export async function getProjects(req, res) {
  try {
    const { all } = req.query;
    const filter = all === "true" ? {} : { active: true };
    const projects = await Project.find(filter).sort({ displayOrder: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching projects.",
    });
  }
}

export async function createProject(req, res) {
  try {
    const { title, subtitle, client, category, location, badge, year, tags, summary, buttonText, image, active, displayOrder } = req.body;

    if (!title || !summary || !image) {
      return res.status(400).json({
        success: false,
        message: "Title, summary, and image are required.",
      });
    }

    let order = displayOrder;
    if (order === undefined) {
      const last = await Project.findOne().sort({ displayOrder: -1 });
      order = last ? last.displayOrder + 1 : 0;
    }

    const project = await Project.create({
      title,
      subtitle: subtitle || "",
      client: client || "",
      category: category || "Cultural Festival",
      location: location || "Mathura, Uttar Pradesh",
      badge: badge || "Cultural Festival",
      year: year || "2026",
      tags: Array.isArray(tags) ? tags : [],
      summary,
      buttonText: buttonText || "Enquire About This Service",
      image,
      active: active !== undefined ? active : true,
      displayOrder: order,
    });

    await logActivity("Created Project", "Project", req.adminId, project._id, project.title);

    return res.status(201).json({
      success: true,
      data: project,
      message: "Project created successfully.",
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "An error occurred while creating project.",
    });
  }
}

export async function updateProject(req, res) {
  try {
    const { id } = req.params;
    const { title, subtitle, client, category, location, badge, year, tags, summary, buttonText, image, active, displayOrder } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    if (image && project.image && image !== project.image) {
      deleteFile(project.image);
    }

    project.title = title !== undefined ? title : project.title;
    project.subtitle = subtitle !== undefined ? subtitle : project.subtitle;
    project.client = client !== undefined ? client : project.client;
    project.category = category !== undefined ? category : project.category;
    project.location = location !== undefined ? location : project.location;
    project.badge = badge !== undefined ? badge : project.badge;
    project.year = year !== undefined ? year : project.year;
    project.tags = tags !== undefined ? (Array.isArray(tags) ? tags : []) : project.tags;
    project.summary = summary !== undefined ? summary : project.summary;
    project.buttonText = buttonText !== undefined ? buttonText : project.buttonText;
    project.image = image !== undefined ? image : project.image;
    project.active = active !== undefined ? active : project.active;
    project.displayOrder = displayOrder !== undefined ? displayOrder : project.displayOrder;

    await project.save();
    await logActivity("Updated Project", "Project", req.adminId, project._id, project.title);

    return res.status(200).json({
      success: true,
      data: project,
      message: "Project updated successfully.",
    });
  } catch (error) {
    console.error("Update project error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "An error occurred while updating project.",
    });
  }
}

export async function deleteProject(req, res) {
  try {
    const { id } = req.params;
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    if (project.image) {
      deleteFile(project.image);
    }

    await Project.findByIdAndDelete(id);
    await logActivity("Deleted Project", "Project", req.adminId, id, project.title);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Delete project error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting project.",
    });
  }
}
