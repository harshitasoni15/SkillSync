const Application = require("../../models/Application");
const { notFound, errorHandler } = require("../../middleware/errorHandler");

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

describe("SkillSync backend", () => {
  test("Application model rejects missing required fields", async () => {
    const application = new Application({});
    await expect(application.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({
        companyName: expect.any(Object),
        jobRole: expect.any(Object),
        applicationDate: expect.any(Object),
      }),
    });
  });

  test("Application model accepts valid enum values", async () => {
    const application = new Application({
      companyName: "Acme",
      jobRole: "Engineer",
      applicationDate: new Date(),
      status: "Interview",
      priority: "High",
      jobType: "Full-time",
      workMode: "Remote",
    });
    await expect(application.validate()).resolves.toBeUndefined();
  });

  test("not-found middleware returns 404 JSON", () => {
    const response = mockResponse();
    notFound({}, response, jest.fn());
    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("CastError is converted to a 400 response", () => {
    const response = mockResponse();
    const error = { name: "CastError" };
    errorHandler(error, {}, response, jest.fn());
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Invalid resource ID");
  });
});
