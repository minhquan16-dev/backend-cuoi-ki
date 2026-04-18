const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
  mongoose
    .connect(
      "mongodb+srv://quanson01627_db_user:0xP0zdvEgxXHi2ae@simpleblog.uggb4kn.mongodb.net/photo_app"
    )
    .then(() => {
      console.log("Successfully connected to MongoDB Atlas!");
    })
    .catch((error) => {
      console.log("Unable to connect to MongoDB Atlas!");
      console.error(error);
    });
}

module.exports = dbConnect;
