const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    jobRole: { type: String, required: true, trim: true, maxlength: 120 },
    status: {
      type: String,
      enum: ["Applied", "Assessment", "Interview", "Offered", "Rejected", "Withdrawn"],
      default: "Applied",
      required: true,
    },
    applicationDate: { type: Date, required: true },
    companyWebsite: { type: String, trim: true, default: "" },
    jobDescription: { type: String, trim: true, maxlength: 5000, default: "" },
    jobUrl: { type: String, trim: true, default: "" },
    jobType: { type: String, enum: ["Internship", "Full-time", "Part-time", "Contract"], default: "Full-time" },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    workMode: { type: String, enum: ["Remote", "Hybrid", "On-site"], default: "On-site" },
    salary: { type: String, trim: true, maxlength: 120, default: "" },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    interviewDate: { type: Date, default: null },
    followUpDate: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true }
);

applicationSchema.index({ companyName: 1, jobRole: 1 });
applicationSchema.index({ status: 1, priority: 1, applicationDate: -1 });

module.exports = mongoose.model("Application", applicationSchema);
