require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const port = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(port, () => console.log(`SkillSync API listening on port ${port}`)))
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
