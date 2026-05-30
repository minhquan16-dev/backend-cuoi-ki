const mongoose = require("mongoose");
const dns = require("dns");
require("dotenv").config();

dns.setServers(["1.1.1.1", "8.8.8.8"]);
async function dbConnect() {
  mongoose
    .connect(process.env.DB_URL)
    .then(() => console.log("Successfully connected to MongoDB Atlas!"))
    .catch((error) => {
      console.log("Unable to connect to MongoDB Atlas!");
      console.error(error);
    });
}

module.exports = dbConnect;
