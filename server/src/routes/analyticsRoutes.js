const express = require("express");
const Application = require("../models/Application");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const applications = await Application.find();
    const countBy = (field) => applications.reduce((acc, item) => {
      const key = item[field] || "Unknown";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const total = applications.length;
    const status = countBy("status");
    const jobType = countBy("jobType");
    const priority = countBy("priority");
    const activityMap = {};
    applications.forEach((item) => {
      const date = item.applicationDate.toISOString().slice(0, 10);
      activityMap[date] = (activityMap[date] || 0) + 1;
    });
    const interviewCount = status.Interview || 0;
    const offerCount = status.Offered || 0;
    res.json({
      success: true,
      data: {
        total,
        byStatus: status,
        byJobType: jobType,
        byPriority: priority,
        overTime: Object.entries(activityMap).sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count })),
        interviewConversionRate: total ? Math.round((interviewCount / total) * 100) : 0,
        offerConversionRate: total ? Math.round((offerCount / total) * 100) : 0,
      },
    });
  } catch (error) { next(error); }
});

module.exports = router;
