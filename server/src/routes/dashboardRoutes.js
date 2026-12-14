const express = require("express");
const Application = require("../models/Application");
const router = express.Router();

router.get("/stats", async (req, res, next) => {
  try {
    const [total, applied, interviews, offers] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: "Applied" }),
      Application.countDocuments({ status: "Interview" }),
      Application.countDocuments({ status: "Offered" }),
    ]);
    res.json({ success: true, data: { totalApplications: total, applied, interviews, offers } });
  } catch (error) { next(error); }
});

router.get("/recent", async (req, res, next) => {
  try {
    const recent = await Application.find().sort({ applicationDate: -1 }).limit(5);
    res.json({ success: true, data: recent });
  } catch (error) { next(error); }
});

router.get("/activity", async (req, res, next) => {
  try {
    const start = new Date();
    start.setMonth(start.getMonth() - 6);
    start.setHours(0, 0, 0, 0);
    const activity = await Application.aggregate([
      { $match: { applicationDate: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$applicationDate" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    res.json({ success: true, data: activity.map((item) => ({ date: item._id, count: item.count })) });
  } catch (error) { next(error); }
});

module.exports = router;
