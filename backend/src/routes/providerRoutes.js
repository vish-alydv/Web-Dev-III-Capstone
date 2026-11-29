import express from 'express';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Review from '../models/Review.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import {
  aggregateProviders,
  getAggregatedProviderById,
  getAggregatedProviderByUserId,
} from '../utils/trustScore.js';

const router = express.Router();

// Public metadata: areas, categories & stats
router.get('/meta', async (req, res) => {
  try {
    const [areas, categories, providers] = await Promise.all([
      Provider.distinct('area'),
      Provider.distinct('category'),
      aggregateProviders({ limit: 100 }),
    ]);

    const totalCompletedJobs = providers.reduce((sum, p) => sum + (p.completedJobs || 0), 0);
    const ratedProviders = providers.filter((p) => p.reviewCount > 0);
    const platformAvgRating = ratedProviders.length
      ? Number(
          (
            ratedProviders.reduce((sum, p) => sum + p.averageRating, 0) /
            ratedProviders.length
          ).toFixed(1)
        )
      : 4.9;

    return res.json({
      areas: areas.sort(),
      categories,
      stats: {
        totalProviders: providers.length,
        totalCompletedJobs,
        platformAvgRating,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load metadata' });
  }
});

// Public search by service, area, query, trust score
router.get('/', async (req, res) => {
  try {
    const {
      service,
      area,
      q,
      minTrust = 0,
      availability,
      sort = 'trust',
      limit = 50,
    } = req.query;

    const match = {};
    if (service && service !== 'All') {
      match.category = service;
    }
    if (area && area !== 'All') {
      match.area = { $regex: new RegExp(area.trim(), 'i') };
    }
    if (availability && availability !== 'All') {
      match.availability = availability;
    }

    let providers = await aggregateProviders({
      match,
      sortBy: sort,
      minTrust: Number(minTrust) || 0,
      limit: Number(limit) || 50,
    });

    if (q && q.trim()) {
      const needle = q.trim().toLowerCase();
      providers = providers.filter((p) => {
        const haystack = [
          p.user?.name,
          p.category,
          p.headline,
          p.area,
          p.bio,
          ...(p.skills || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      });
    }

    return res.json({ providers });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to search providers' });
  }
});

// Provider gets/updates own profile (RBAC: provider)
router.get('/me/profile', authenticate, authorizeRoles('provider'), async (req, res) => {
  try {
    const profile = await getAggregatedProviderByUserId(req.user._id);
    if (!profile) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }
    const reviews = await Review.find({ provider: profile._id })
      .populate('customer', 'name area avatarColor')
      .sort({ createdAt: -1 })
      .limit(20);

    return res.json({ provider: profile, reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load profile' });
  }
});

router.put('/me/profile', authenticate, authorizeRoles('provider'), async (req, res) => {
  try {
    const {
      category,
      headline,
      skills,
      area,
      hourlyRate,
      visitFee,
      experienceYears,
      availability,
      responseTimeMins,
      bio,
    } = req.body;

    const provider = await Provider.findOne({ user: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }

    if (category) provider.category = category;
    if (headline !== undefined) provider.headline = headline.trim();
    if (skills !== undefined) {
      provider.skills = Array.isArray(skills)
        ? skills.map((s) => s.trim()).filter(Boolean)
        : String(skills)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }
    if (area !== undefined) {
      provider.area = area.trim();
      await User.findByIdAndUpdate(req.user._id, { area: provider.area });
    }
    if (hourlyRate !== undefined) provider.hourlyRate = Math.max(100, Number(hourlyRate));
    if (visitFee !== undefined) provider.visitFee = Math.max(0, Number(visitFee));
    if (experienceYears !== undefined) {
      provider.experienceYears = Math.max(0, Number(experienceYears));
    }
    if (availability) provider.availability = availability;
    if (responseTimeMins !== undefined) {
      provider.responseTimeMins = Math.max(5, Number(responseTimeMins));
    }
    if (bio !== undefined) provider.bio = bio.trim();

    await provider.save();
    const updated = await getAggregatedProviderByUserId(req.user._id);
    return res.json({ provider: updated, message: 'Provider profile updated' });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to update profile' });
  }
});

// Public single provider profile with aggregated Trust Score + reviews
router.get('/:id', async (req, res) => {
  try {
    const provider = await getAggregatedProviderById(req.params.id);
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const reviews = await Review.find({ provider: provider._id })
      .populate('customer', 'name area avatarColor')
      .sort({ createdAt: -1 });

    return res.json({ provider, reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load provider' });
  }
});

export default router;
