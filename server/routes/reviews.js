const express = require("express");
const {
  createReview,
  getReviews,
  deleteReview
} = require("../controllers/reviewController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", createReview);
router.get("/", getReviews);
router.delete("/:id", auth, deleteReview);

module.exports = router;
