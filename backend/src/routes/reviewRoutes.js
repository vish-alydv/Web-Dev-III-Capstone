import express from 'express';
import Review from '../models/Review.js';
import ServiceRequest from '../models/ServiceRequest.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { getAggregatedProviderById } from '../utils/trustScore.js';

const router = express.Router();

// Public recent verified reviews for homepage showcase
router.get('/recent', async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('customer', 'name area avatarColor')
      .populate({
        path: 'provider',
        select: 'category headline area',
        populate: { path: 'user', select: 'name' },
      })
      .sort({ createdAt: -1 })
      .limit(8);

    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load reviews' });
  }
});

// Customer submits rating & review after job completion
router.post('/', authenticate, authorizeRoles('customer'), async (req, res) => {
  try {
    const { serviceRequestId, rating, comment, tags = [] } = req.body;

    if (!serviceRequestId || !rating || !comment) {
      return res.status(400).json({
        message: 'Service request, star rating, and comment are required',
      });
    }

    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const serviceRequest = await ServiceRequest.findById(serviceRequestId);
    if (!serviceRequest) {
      return res.status(404).json({ message: 'Job request not found' });
    }

    if (serviceRequest.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only review your own completed jobs' });
    }

    if (serviceRequest.status !== 'completed') {
      return res.status(400).json({
        message: 'You can only rate a provider after the job is completed',
      });
    }

    const existing = await Review.findOne({ serviceRequest: serviceRequest._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already rated this job' });
    }

    const review = await Review.create({
      serviceRequest: serviceRequest._id,
      customer: req.user._id,
      provider: serviceRequest.provider,
      rating: numericRating,
      comment: comment.trim(),
      tags: Array.isArray(tags) ? tags.slice(0, 4) : [],
    });

    const updatedProvider = await getAggregatedProviderById(serviceRequest.provider);

    return res.status(201).json({
      review,
      providerTrust: updatedProvider
        ? {
            averageRating: updatedProvider.averageRating,
            completedJobs: updatedProvider.completedJobs,
            trustScore: updatedProvider.trustScore,
          }
        : null,
      message: 'Thank you! Your review updated the provider Trust Score.',
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to submit review' });
  }
});

export default router;
