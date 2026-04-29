require("dotenv").config();

const express = require("express");
const PORT = process.env.PORT || 3000;
const cors = require("cors");
const bodyParser = require("body-parser");

const schoolRoutes = require("./routes/schoolRoutes");

const app = express();

app.use(cors());
app.use(bodyParser.json());

app.use("/api", schoolRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
