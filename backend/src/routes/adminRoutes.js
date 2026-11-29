import express from 'express';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import ServiceRequest from '../models/ServiceRequest.js';
import Review from '../models/Review.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { aggregateProviders } from '../utils/trustScore.js';

const router = express.Router();

// All admin routes strictly protected by RBAC middleware
router.use(authenticate, authorizeRoles('admin'));

router.get('/overview', async (req, res) => {
  try {
    const [
      totalUsers,
      customersCount,
      providersCount,
      requests,
      providers,
      recentReviews,
      users,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      ServiceRequest.find()
        .populate('customer', 'name email area')
        .populate({
          path: 'provider',
          select: 'category area',
          populate: { path: 'user', select: 'name email' },
        })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      aggregateProviders({ limit: 50 }),
      Review.find()
        .populate('customer', 'name area')
        .populate({
          path: 'provider',
          select: 'category',
          populate: { path: 'user', select: 'name' },
        })
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
      User.find().select('-password -refreshTokens').sort({ createdAt: -1 }).limit(40).lean(),
    ]);

    const statusCounts = {
      requested: 0,
      accepted: 0,
      rejected: 0,
      completed: 0,
    };
    requests.forEach((r) => {
      if (statusCounts[r.status] !== undefined) statusCounts[r.status] += 1;
    });

    const avgTrustScore = providers.length
      ? Math.round(
          providers.reduce((sum, p) => sum + (p.trustScore || 0), 0) / providers.length
        )
      : 0;

    return res.json({
      stats: {
        totalUsers,
        customersCount,
        providersCount,
        totalRequests: requests.length,
        avgTrustScore,
        statusCounts,
      },
      providers,
      requests,
      recentReviews,
      users,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load admin overview' });
  }
});

router.patch('/providers/:id/verify', async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }
    provider.verified = !provider.verified;
    await provider.save();
    return res.json({
      verified: provider.verified,
      message: provider.verified ? 'Provider verified' : 'Provider verification removed',
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to update verification' });
  }
});

router.delete('/reviews/:id', async (req, res) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Review not found' });
    }
    return res.json({ message: 'Review removed by admin' });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to remove review' });
  }
});

export default router;
