const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");

const db = mysql.createConnection({
  host: "YOUR_RDS_ENDPOINT",
  user: "admin",
  password: "YOUR_PASSWORD",
  database: "hospital",

  ssl: {
    ca: fs.readFileSync(
      path.join(__dirname, "global-bundle.pem")
    ),
    rejectUnauthorized: true
  }
});

db.connect(err => {
  if (err) {
    console.log(err);
  } else {
    console.log("RDS Connected");
  }
});

module.exports = db;
