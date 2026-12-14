const express = require("express");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const controller = require("../controllers/applicationController");

const router = express.Router();
const objectId = param("id").isMongoId().withMessage("Invalid application ID");
const applicationValidation = [
  body("companyName").trim().notEmpty().withMessage("Company name is required").isLength({ max: 120 }),
  body("jobRole").trim().notEmpty().withMessage("Job role is required").isLength({ max: 120 }),
  body("status").optional().isIn(["Applied", "Assessment", "Interview", "Offered", "Rejected", "Withdrawn"]),
  body("applicationDate").notEmpty().withMessage("Application date is required").isISO8601().toDate(),
  body("jobType").optional().isIn(["Internship", "Full-time", "Part-time", "Contract"]),
  body("workMode").optional().isIn(["Remote", "Hybrid", "On-site"]),
  body("priority").optional().isIn(["Low", "Medium", "High"]),
  body("companyWebsite").optional({ checkFalsy: true }).isURL().withMessage("Enter a valid company website"),
  body("jobUrl").optional({ checkFalsy: true }).isURL().withMessage("Enter a valid job posting URL"),
  body("interviewDate").optional({ checkFalsy: true }).isISO8601().toDate(),
  body("followUpDate").optional({ checkFalsy: true }).isISO8601().toDate(),
];

router.get("/", controller.getApplications);
router.post("/", applicationValidation, validate, controller.createApplication);
router.get("/:id", objectId, validate, controller.getApplication);
router.put("/:id", [objectId, ...applicationValidation], validate, controller.updateApplication);
router.patch("/:id/status", [objectId, body("status").isIn(["Applied", "Assessment", "Interview", "Offered", "Rejected", "Withdrawn"])], validate, controller.updateStatus);
router.delete("/:id", objectId, validate, controller.deleteApplication);

module.exports = router;
