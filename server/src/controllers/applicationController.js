const Application = require("../models/Application");

async function getApplications(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const query = {};
    if (req.query.search) {
      const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [{ companyName: { $regex: escaped, $options: "i" } }, { jobRole: { $regex: escaped, $options: "i" } }];
    }
    ["status", "priority", "jobType"].forEach((field) => {
      if (req.query[field]) query[field] = req.query[field];
    });
    const sortField = req.query.sort === "company" ? "companyName" : "applicationDate";
    const sortDirection = req.query.order === "asc" ? 1 : -1;
    const [applications, total] = await Promise.all([
      Application.find(query).sort({ [sortField]: sortDirection }).skip((page - 1) * limit).limit(limit),
      Application.countDocuments(query),
    ]);
    res.json({ success: true, data: applications, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
}

async function getApplication(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.json({ success: true, data: application });
  } catch (error) { next(error); }
}

async function createApplication(req, res, next) {
  try {
    const application = await Application.create(req.body);
    res.status(201).json({ success: true, message: "Application created", data: application });
  } catch (error) { next(error); }
}

async function updateApplication(req, res, next) {
  try {
    const application = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.json({ success: true, message: "Application updated", data: application });
  } catch (error) { next(error); }
}

async function updateStatus(req, res, next) {
  try {
    const application = await Application.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.json({ success: true, message: "Status updated", data: application });
  } catch (error) { next(error); }
}

async function deleteApplication(req, res, next) {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    res.json({ success: true, message: "Application deleted" });
  } catch (error) { next(error); }
}

module.exports = { getApplications, getApplication, createApplication, updateApplication, updateStatus, deleteApplication };
