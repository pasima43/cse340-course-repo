import {
  getAllProjects,
  getProjectDetails,
  createProject,
  updateProject,
} from "../models/projects.js";
import { getAllOrganizations } from "../models/organizations.js";
import {
  addVolunteer,
  removeVolunteer,
  isUserVolunteer,
} from "../models/volunteers.js";
import { body, validationResult } from "express-validator";

const showProjectsPage = async (req, res) => {
  const projects = await getAllProjects();
  const title = "Service Projects";

  res.render("projects", { title, projects });
};

const projectValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Project title is required")
    .isLength({ min: 3, max: 150 })
    .withMessage("Project title must be between 3 and 150 characters"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Project description is required")
    .isLength({ max: 1000 })
    .withMessage("Project description cannot exceed 1000 characters"),
  body("location")
    .trim()
    .notEmpty()
    .withMessage("Project location is required")
    .isLength({ max: 200 })
    .withMessage("Project location cannot exceed 200 characters"),
  body("date")
    .notEmpty()
    .withMessage("Project date is required")
    .isISO8601()
    .withMessage("Please provide a valid date"),
  body("organizationId")
    .notEmpty()
    .withMessage("Organization is required")
    .isInt()
    .withMessage("Organization must be a valid number"),
];

const showProjectDetailsPage = async (req, res) => {
  const projectId = req.params.id;
  const projectDetails = await getProjectDetails(projectId);
  const title = "Project Details";

  let isVolunteer = false;
  if (req.session.user) {
    isVolunteer = await isUserVolunteer(req.session.user.user_id, projectId);
  }

  res.render("project", { title, projectDetails, isVolunteer });
};

const showNewProjectForm = async (req, res) => {
  const organizations = await getAllOrganizations();
  const title = "Add New Service Project";

  res.render("new-project", { title, organizations });
};

const processNewProjectForm = async (req, res) => {
  const results = validationResult(req);
  if (!results.isEmpty()) {
    results.array().forEach((error) => {
      req.flash("error", error.msg);
    });
    return res.redirect("/new-project");
  }

  const { title, description, location, date, organizationId } = req.body;

  await createProject(title, description, location, date, organizationId);

  req.flash("success", "Service project added successfully!");
  res.redirect("/projects");
};

const showEditProjectForm = async (req, res) => {
  const projectId = req.params.id;
  const projectDetails = await getProjectDetails(projectId);
  const organizations = await getAllOrganizations();
  const title = "Edit Service Project";

  res.render("edit-project", { title, projectDetails, organizations });
};

const processEditProjectForm = async (req, res) => {
  const projectId = req.params.id;

  const results = validationResult(req);
  if (!results.isEmpty()) {
    results.array().forEach((error) => {
      req.flash("error", error.msg);
    });
    return res.redirect(`/edit-project/${projectId}`);
  }

  const { title, description, location, date, organizationId } = req.body;

  await updateProject(
    projectId,
    title,
    description,
    location,
    date,
    organizationId,
  );

  req.flash("success", "Service project updated successfully!");
  res.redirect(`/project/${projectId}`);
};

const processVolunteer = async (req, res) => {
  const projectId = req.params.projectId;

  await addVolunteer(req.session.user.user_id, projectId);

  req.flash("success", "You are now volunteering for this project!");
  res.redirect(`/project/${projectId}`);
};

const processRemoveVolunteer = async (req, res) => {
  const projectId = req.params.projectId;

  await removeVolunteer(req.session.user.user_id, projectId);

  req.flash("success", "You have been removed from this project.");

  if (req.body.returnTo === "dashboard") {
    return res.redirect("/dashboard");
  }

  res.redirect(`/project/${projectId}`);
};

export {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  processNewProjectForm,
  showEditProjectForm,
  processEditProjectForm,
  projectValidation,
  processVolunteer,
  processRemoveVolunteer,
};