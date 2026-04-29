const express = require("express");
const router = express.Router();
const db = require("../db");

// Distant calculation
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

// Add School API
router.post("/addSchool", (req, res) => {
  const { name, address, latitude, longitude } = req.body;

  if (!name || !address || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (typeof name !== "string" || typeof address !== "string") {
    return res
      .status(400)
      .json({ message: "Name and address must be strings" });
  }

  if (isNaN(latitude) || isNaN(longitude)) {
    return res
      .status(400)
      .json({ message: "Latitude and Longitude must be numbers" });
  }

  const sql = `
        INSERT INTO schools (name, address, latitude, longitude)
        VALUES (?, ?, ?, ?)
    `;

  db.query(sql, [name, address, latitude, longitude], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    res.status(201).json({
      message: "School added successfully",
      schoolId: result.insertId,
    });
  });
});

// Get Nearby Schools API
router.get("/listSchools", (req, res) => {
  const { latitude, longitude } = req.query;

  if (latitude === undefined || longitude === undefined) {
    return res
      .status(400)
      .json({ message: "Latitude and Longitude are required" });
  }

  if (isNaN(latitude) || isNaN(longitude)) {
    return res
      .status(400)
      .json({ message: "Latitude and Longitude must be numbers" });
  }

  db.query("SELECT * FROM schools", (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    const userLat = parseFloat(latitude);
    const userLon = parseFloat(longitude);

    const schoolsWithDistance = results.map((school) => {
      const distance = getDistance(
        userLat,
        userLon,
        parseFloat(school.latitude),
        parseFloat(school.longitude),
      );

      return {
        ...school,
        distance: Number(distance.toFixed(2)),
      };
    });

    // Sort by nearest
    schoolsWithDistance.sort((a, b) => a.distance - b.distance);

    res.json({
      count: schoolsWithDistance.length,
      schools: schoolsWithDistance,
    });
  });
});

module.exports = router;
