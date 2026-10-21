import CaseStudy from "../models/CaseStudy.js";
import { logActivity } from "../utils/logger.js";
import { deleteFile } from "../utils/storage.js";

export async function getCaseStudies(req, res) {
  try {
    const { all } = req.query;
    const filter = all === "true" ? {} : { active: true };
    const caseStudies = await CaseStudy.find(filter).sort({ displayOrder: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: caseStudies,
    });
  } catch (error) {
    console.error("Get case studies error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching case studies.",
    });
  }
}

export async function createCaseStudy(req, res) {
  try {
    const { title, client, timeline, metrics, brief, execution, image, tags, scopeLabel, contributionLabel, highlightLabel, buttonText, active, displayOrder } = req.body;

    if (!title || !brief || !execution || !image) {
      return res.status(400).json({
        success: false,
        message: "Title, brief, execution, and image are required.",
      });
    }

    let order = displayOrder;
    if (order === undefined) {
      const last = await CaseStudy.findOne().sort({ displayOrder: -1 });
      order = last ? last.displayOrder + 1 : 0;
    }

    const caseStudy = await CaseStudy.create({
      title,
      client: client || "",
      timeline: timeline || "",
      metrics: Array.isArray(metrics) ? metrics : [],
      brief,
      execution,
      image,
      tags: Array.isArray(tags) ? tags : [],
      scopeLabel: scopeLabel || "The Work",
      contributionLabel: contributionLabel || "Our Contribution",
      highlightLabel: highlightLabel || "Key Highlight",
      buttonText: buttonText || "Discuss a Similar Project",
      active: active !== undefined ? active : true,
      displayOrder: order,
    });

    await logActivity("Created Case Study", "CaseStudy", req.adminId, caseStudy._id, caseStudy.title);

    return res.status(201).json({
      success: true,
      data: caseStudy,
      message: "Case study created successfully.",
    });
  } catch (error) {
    console.error("Create case study error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "An error occurred while creating case study.",
    });
  }
}

export async function updateCaseStudy(req, res) {
  try {
    const { id } = req.params;
    const { title, client, timeline, metrics, brief, execution, image, tags, scopeLabel, contributionLabel, highlightLabel, buttonText, active, displayOrder } = req.body;

    const caseStudy = await CaseStudy.findById(id);
    if (!caseStudy) {
      return res.status(404).json({
        success: false,
        message: "Case study not found.",
      });
    }

    if (image && caseStudy.image && image !== caseStudy.image) {
      deleteFile(caseStudy.image);
    }

    caseStudy.title = title !== undefined ? title : caseStudy.title;
    caseStudy.client = client !== undefined ? client : caseStudy.client;
    caseStudy.timeline = timeline !== undefined ? timeline : caseStudy.timeline;
    caseStudy.metrics = metrics !== undefined ? (Array.isArray(metrics) ? metrics : []) : caseStudy.metrics;
    caseStudy.brief = brief !== undefined ? brief : caseStudy.brief;
    caseStudy.execution = execution !== undefined ? execution : caseStudy.execution;
    caseStudy.image = image !== undefined ? image : caseStudy.image;
    caseStudy.tags = tags !== undefined ? (Array.isArray(tags) ? tags : []) : caseStudy.tags;
    caseStudy.scopeLabel = scopeLabel !== undefined ? scopeLabel : caseStudy.scopeLabel;
    caseStudy.contributionLabel = contributionLabel !== undefined ? contributionLabel : caseStudy.contributionLabel;
    caseStudy.highlightLabel = highlightLabel !== undefined ? highlightLabel : caseStudy.highlightLabel;
    caseStudy.buttonText = buttonText !== undefined ? buttonText : caseStudy.buttonText;
    caseStudy.active = active !== undefined ? active : caseStudy.active;
    caseStudy.displayOrder = displayOrder !== undefined ? displayOrder : caseStudy.displayOrder;

    await caseStudy.save();
    await logActivity("Updated Case Study", "CaseStudy", req.adminId, caseStudy._id, caseStudy.title);

    return res.status(200).json({
      success: true,
      data: caseStudy,
      message: "Case study updated successfully.",
    });
  } catch (error) {
    console.error("Update case study error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "An error occurred while updating case study.",
    });
  }
}

export async function deleteCaseStudy(req, res) {
  try {
    const { id } = req.params;
    const caseStudy = await CaseStudy.findById(id);
    if (!caseStudy) {
      return res.status(404).json({
        success: false,
        message: "Case study not found.",
      });
    }

    if (caseStudy.image) {
      deleteFile(caseStudy.image);
    }

    await CaseStudy.findByIdAndDelete(id);
    await logActivity("Deleted Case Study", "CaseStudy", req.adminId, id, caseStudy.title);

    return res.status(200).json({
      success: true,
      message: "Case study deleted successfully.",
    });
  } catch (error) {
    console.error("Delete case study error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting case study.",
    });
  }
}
