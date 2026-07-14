# Patient Registration System on AWS — Deployment Guide (Fixed Version)

## Architecture

```
Browser
   │
   ▼
EC2 (Amazon Linux 2023)
   │
Node.js + Express + EJS
   │
   ▼
Amazon RDS (MariaDB/MySQL)
```

---

## Step 1: Launch EC2

**Security Group — Inbound Rules**

| Type       | Port |
|------------|------|
| SSH        | 22   |
| HTTP       | 80   |
| Custom TCP | 3000 |

---

## Step 2: Connect to EC2

```bash
ssh -i yogi.pem ec2-user@EC2_PUBLIC_IP
```

Become root:

```bash
sudo -i
```

---

## Step 3: Install Node.js

Amazon Linux 2023:

```bash
dnf update -y
dnf install nodejs -y
```

Verify:

```bash
node -v
npm -v
```

---

## Step 4: Create Project

```bash
mkdir patient-registration
cd patient-registration
npm init -y
```

---

## Step 5: Install Packages

```bash
npm install express mysql2 ejs body-parser
```

---

## Step 6: Project Structure

```
patient-registration/
├── server.js
├── db.js
├── global-bundle.pem
├── package.json
├── routes/
│   └── patient.js
└── views/
    ├── register.ejs
    └── patient.ejs
```

---

Create the `routes` and `views` folders now so the files below have somewhere to go:

```bash
mkdir routes views
```

---

## Step 7: Create RDS Instance

- **Engine:** MariaDB
- **Database name:** `hospital`
- **Username:** `admin`
- **Password:** `********`
- **Public access:** Yes
- **Security Group port:** `3306`
- **Source:** EC2 Security Group

---

## Step 8: Download SSL Certificate

This fixes the `ER_SECURE_TRANSPORT_REQUIRED` error.

```bash
curl -o global-bundle.pem https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem
```

Verify:

```bash
ls
```

You should see `global-bundle.pem` in the directory.

---

## Step 9: Create the Database

Install the MySQL client:

```bash
dnf install mariadb105 -y
```

Connect to RDS:

```bash
mysql \
  -h YOUR_RDS_ENDPOINT \
  -u admin \
  -p \
  --ssl-ca=global-bundle.pem
```

Create the database and table:

```sql
CREATE DATABASE hospital;

USE hospital;

CREATE TABLE patients(
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100),
  age INT,
  gender VARCHAR(20),
  phone VARCHAR(20)
);
```

---

## Step 10: `db.js` (SSL Fixed)

Create the file with vim:

```bash
vim db.js
```

Press `i` to enter insert mode, paste the code below, then press `Esc` and type `:wq` to save and exit.

```javascript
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
```

---

## Step 11: `server.js`

Create the file with vim:

```bash
vim server.js
```

Press `i`, paste the code, then `Esc` followed by `:wq` to save.

```javascript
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
```

---

## Step 12: `routes/patient.js`

Open the file in vim (the `routes` folder was already created in Step 6):

```bash
vim routes/patient.js
```

Press `i`, paste the code, then `Esc` followed by `:wq` to save.

```javascript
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
```

---

## Step 13: `views/register.ejs`

Open the file in vim (the `views` folder was already created in Step 6):

```bash
vim views/register.ejs
```

Press `i`, paste the code, then `Esc` followed by `:wq` to save.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Patient Registration</title>

    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">

    <style>
        *{
            margin:0;
            padding:0;
            box-sizing:border-box;
            font-family:'Poppins',sans-serif;
        }

        body{
            height:100vh;
            display:flex;
            justify-content:center;
            align-items:center;
            background:linear-gradient(135deg,#0f2027,#203a43,#2c5364);
        }

        .container{
            width:420px;
            background:#fff;
            border-radius:18px;
            padding:35px;
            box-shadow:0 20px 50px rgba(0,0,0,.3);
            animation:fade 0.8s ease;
        }

        @keyframes fade{
            from{
                opacity:0;
                transform:translateY(20px);
            }
            to{
                opacity:1;
                transform:translateY(0);
            }
        }

        .logo{
            font-size:60px;
            text-align:center;
        }

        h2{
            text-align:center;
            margin:10px 0 25px;
            color:#0d47a1;
        }

        .input-group{
            margin-bottom:18px;
        }

        label{
            display:block;
            font-weight:500;
            margin-bottom:6px;
            color:#333;
        }

        input,
        select{
            width:100%;
            padding:13px;
            border:1px solid #ccc;
            border-radius:10px;
            font-size:15px;
            transition:.3s;
        }

        input:focus,
        select:focus{
            border-color:#1565c0;
            outline:none;
            box-shadow:0 0 8px rgba(21,101,192,.25);
        }

        button{
            width:100%;
            padding:14px;
            border:none;
            border-radius:10px;
            background:#1565c0;
            color:white;
            font-size:17px;
            cursor:pointer;
            transition:.3s;
            font-weight:600;
        }

        button:hover{
            background:#0d47a1;
            transform:scale(1.02);
        }

        .footer{
            text-align:center;
            margin-top:20px;
            color:#666;
            font-size:13px;
        }

        @media(max-width:500px){
            .container{
                width:90%;
            }
        }

    </style>
</head>

<body>

<div class="container">

    <div class="logo">
        🏥
    </div>

    <h2>Patient Registration</h2>

    <form action="/register" method="POST">

        <div class="input-group">
            <label>Full Name</label>
            <input
                type="text"
                name="name"
                placeholder="Enter patient's full name"
                required>
        </div>

        <div class="input-group">
            <label>Age</label>
            <input
                type="number"
                name="age"
                placeholder="Enter age"
                min="0"
                max="120"
                required>
        </div>

        <div class="input-group">
            <label>Gender</label>

            <select name="gender" required>
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
            </select>
        </div>
        <div class="input-group">
            <label>Phone Number</label>
            <input
                type="tel"
                name="phone"
                placeholder="Enter mobile number"
                pattern="[0-9]{10}"
                required>
        </div>
        <button type="submit">
            Register Patient
        </button>
    </form>
    <div class="footer">
        Healthcare Management System © 2026
    </div>

</div>
</body>
</html>
```

---

## Step 14: `views/patient.ejs`

Create the file with vim:

```bash
vim views/patient.ejs
```

Press `i`, paste the code, then `Esc` followed by `:wq` to save.

```html
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Patient Records</title>

    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
        rel="stylesheet">

    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Poppins', sans-serif;
        }

        body {
            background: #eef4ff;
            padding: 40px;
        }

        .container {
            max-width: 1200px;
            margin: auto;
        }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
        }

        .header h1 {
            color: #1565c0;
        }

        .btn {
            background: #1565c0;
            color: white;
            padding: 12px 22px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            transition: 0.3s;
        }

        .btn:hover {
            background: #0d47a1;
        }

        .search {
            margin-bottom: 20px;
        }

        .search input {
            width: 100%;
            padding: 12px;
            border-radius: 8px;
            border: 1px solid #ccc;
            font-size: 16px;
        }

        .table-box {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 10px 25px rgba(0, 0, 0, .1);
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        thead {
            background: #1565c0;
            color: white;
        }

        th,
        td {
            padding: 16px;
            text-align: left;
        }

        tbody tr:nth-child(even) {
            background: #f7f9fc;
        }

        tbody tr:hover {
            background: #d9ebff;
        }

        .status {
            background: #4caf50;
            color: white;
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 13px;
        }

        .footer {
            margin-top: 20px;
            text-align: center;
            color: #666;
        }

        @media (max-width: 768px) {
            table {
                display: block;
                overflow-x: auto;
            }

            .header {
                flex-direction: column;
                gap: 15px;
                align-items: flex-start;
            }
        }
    </style>
</head>

<body>

    <div class="container">

        <div class="header">
            <h1>🏥 Patient Records</h1>
            <a href="/" class="btn">+ Register New Patient</a>
        </div>

        <div class="search">
            <input type="text" id="search" placeholder="Search patient by name..." onkeyup="searchTable()">
        </div>

        <div class="table-box">

            <table id="patientTable">

                <thead>
                    <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Gender</th>
                        <th>Phone</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>

                    <% patients.forEach((patient, index)=> { %>

                        <tr>
                            <td>
                                <%= index + 1 %>
                            </td>

                            <td>
                                <%= patient.name %>
                            </td>

                            <td>
                                <%= patient.age %>
                            </td>

                            <td>
                                <%= patient.gender %>
                            </td>

                            <td>
                                <%= patient.phone %>
                            </td>

                            <td>
                                <span class="status">Registered</span>
                            </td>
                        </tr>

                    <% }) %>

                </tbody>

            </table>

        </div>

        <div class="footer">
            Healthcare Management System © 2026
        </div>

    </div>

    <script>
        function searchTable() {

            let input = document.getElementById("search").value.toUpperCase();

            let table = document.getElementById("patientTable");

            let tr = table.getElementsByTagName("tr");

            for (let i = 1; i < tr.length; i++) {

                let td = tr[i].getElementsByTagName("td")[1];

                if (td) {

                    let txt = td.textContent || td.innerText;

                    tr[i].style.display =
                        txt.toUpperCase().indexOf(input) > -1 ? "" : "none";
                }
            }
        }
    </script>

</body>

</html>
```

---

## Step 15: Start the Application

```bash
node server.js
```

Expected output:

```
RDS Connected
Server Started on Port 3000
```

---

## Step 16: Test on EC2

```bash
curl http://localhost:3000
```

---

## Step 17: Open in Browser

```
http://EC2_PUBLIC_IP:3000
```

Example:

```
http://13.206.xx.xx:3000
```

---

## Step 18: Run Permanently with PM2

Install PM2:

```bash
npm install -g pm2
```

Start the app:

```bash
pm2 start server.js --name patient-app
```

Save the process list:

```bash
pm2 save
```

Enable auto-start on reboot:

```bash
pm2 startup
```

Copy and execute the command PM2 displays after running `pm2 startup`.

---

## Quick Vim Reference

Used throughout this guide to create and edit files on EC2.

| Command | Action |
|---|---|
| `vim filename` | Open (or create) a file in vim |
| `i` | Enter insert mode (start typing/pasting) |
| `Esc` | Exit insert mode back to normal mode |
| `:wq` | Save and quit |
| `:q!` | Quit without saving |
| `dd` | Delete the current line |
| `yy` | Copy (yank) the current line |
| `p` | Paste after the cursor |
| `/searchterm` then `Enter` | Search inside the file |
| `:%s/old/new/g` | Find and replace all occurrences in the file |

**Tip:** When pasting multi-line code into vim over SSH, use `:set paste` before pressing `i` to avoid auto-indent messing up formatting, then `:set nopaste` afterward.

---

## Common Errors & Fixes

| Error | Fix |
|---|---|
| `npm not found` | `dnf install nodejs -y` |
| `ER_SECURE_TRANSPORT_REQUIRED` | Add SSL config in `db.js`: `ssl: { ca: fs.readFileSync("global-bundle.pem") }` |
| Application not accessible from browser | Open port `3000/TCP` in the Security Group, and ensure `app.listen(3000, "0.0.0.0")` in `server.js` |
| `Cannot GET /` | Add a root route: `router.get("/", (req, res) => { res.render("register"); });` |

---

This guide includes the fixes for the SSL, port, and routing issues encountered during deployment on Amazon Linux 2023 with AWS RDS.
