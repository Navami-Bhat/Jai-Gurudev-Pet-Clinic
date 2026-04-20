const Review = require("../models/Review");

async function createReview(req, res) {
  try {
    const { name, rating, comment } = req.body;

    if (!name || !rating || !comment) {
      return res.status(400).json({ success: false, message: "All review fields are required." });
    }

    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5." });
    }

    const review = await Review.create({
      name: name.trim(),
      rating: numericRating,
      comment: comment.trim()
    });

    return res.status(201).json({ success: true, data: review });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error while creating review." });
  }
}

async function getReviews(req, res) {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error while fetching reviews." });
  }
}

async function deleteReview(req, res) {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found." });
    }

    return res.status(200).json({ success: true, data: review, message: "Review deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Server error while deleting review." });
  }
}

module.exports = {
  createReview,
  getReviews,
  deleteReview
};
