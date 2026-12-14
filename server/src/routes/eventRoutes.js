const express = require("express");
const Application = require("../models/Application");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const applications = await Application.find({
      $or: [{ interviewDate: { $ne: null } }, { followUpDate: { $ne: null } }],
    });
    const now = new Date();
    const events = [];
    applications.forEach((application) => {
      if (application.interviewDate) {
        events.push({
          id: `${application._id}-interview`,
          applicationId: application._id,
          companyName: application.companyName,
          jobRole: application.jobRole,
          type: "Interview",
          date: application.interviewDate,
          upcoming: application.interviewDate >= now,
        });
      }
      if (application.followUpDate) {
        events.push({
          id: `${application._id}-followup`,
          applicationId: application._id,
          companyName: application.companyName,
          jobRole: application.jobRole,
          type: "Follow-up",
          date: application.followUpDate,
          upcoming: application.followUpDate >= now,
        });
      }
    });
    events.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json({ success: true, data: events });
  } catch (error) { next(error); }
});

module.exports = router;
