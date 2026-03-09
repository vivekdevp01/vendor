const { SupraDB } = require("supra-core");
require("dotenv").config();
const { User } = require("./models/User");

const db = new SupraDB({
  connectionString: process.env.DATABASE_URL,
  dialect: "postgres",
  ssl: { rejectUnauthorized: false },
});


db.addModels([User]);

db.sync()
  .then(() => console.log("Database synced successfully"))
  .catch((err) => console.error("Error syncing database:", err));

module.exports = { User };

module.exports = { db };
