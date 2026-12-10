const mongoose = require("mongoose");
require("dotenv").config({ path: require("node:path").join(__dirname, ".env") });
require("dotenv").config();

const app = require("./app");

const port = process.env.PORT || 5000;
const uri = process.env.ATLAS_URI;

async function connectDb() {
  if (!uri) {
    console.warn(
      "ATLAS_URI is not set — running with the in-memory store. " +
        "Copy backend/.env.example to backend/.env and set ATLAS_URI to use MongoDB."
    );
    return;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB database connection established successfully");
  } catch (err) {
    // Do not crash: the API keeps working on the in-memory store.
    console.warn("MongoDB connection failed, using in-memory store:", err.message);
  }
}

connectDb().then(() => {
  app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
  });
});
