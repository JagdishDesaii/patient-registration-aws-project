const express = require("express");
const router = express.Router();

const db = require("../db");

router.get("/", (req, res) => {
  res.render("register");
});

router.post("/register", (req, res) => {

  const {
    name,
    age,
    gender,
    phone
  } = req.body;

  db.query(
    "INSERT INTO patients(name,age,gender,phone) VALUES(?,?,?,?)",
    [name, age, gender, phone],
    (err) => {

      if (err) throw err;

      res.redirect("/patients");
    }
  );
});

router.get("/patients", (req, res) => {

  db.query(
    "SELECT * FROM patients",
    (err, result) => {

      if (err) throw err;

      res.render("patient", {
        patients: result
      });
    }
  );
});

module.exports = router;
