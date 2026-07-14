const express = require("express");
const bodyParser = require("body-parser");

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));

app.set("view engine", "ejs");

const patientRoutes = require("./routes/patient");

app.use("/", patientRoutes);

app.listen(3000, "0.0.0.0", () => {
  console.log("Server Started on Port 3000");
});
