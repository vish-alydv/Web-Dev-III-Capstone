import express from 'express';
import Provider from '../models/Provider.js';
import ServiceRequest from '../models/ServiceRequest.js';
import Review from '../models/Review.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

const VALID_TRANSITIONS = {
  requested: ['accepted', 'rejected'],
  accepted: ['completed'],
  rejected: [],
  completed: [],
};

// Customer creates a job request
router.post('/', authenticate, authorizeRoles('customer'), async (req, res) => {
  try {
    const {
      providerId,
      serviceTitle,
      description,
      area,
      address,
      preferredDate,
      preferredSlot,
      urgency = 'Standard',
    } = req.body;

    if (!providerId || !serviceTitle || !description || !address || !preferredDate) {
      return res.status(400).json({
        message: 'Provider, service title, description, address, and preferred date are required',
      });
    }

    const provider = await Provider.findById(providerId).populate('user', 'name email area');
    if (!provider) {
      return res.status(404).json({ message: 'Selected provider not found' });
    }

    const created = await ServiceRequest.create({
      customer: req.user._id,
      provider: provider._id,
      serviceTitle: serviceTitle.trim(),
      description: description.trim(),
      area: (area || req.user.area || provider.area).trim(),
      address: address.trim(),
      preferredDate,
      preferredSlot: preferredSlot || 'Morning (9 AM - 12 PM)',
      quotedRate: provider.hourlyRate,
      urgency,
      status: 'requested',
      statusHistory: [
        {
          status: 'requested',
          note: `Requested ${provider.user?.name || 'provider'} for ${serviceTitle.trim()}`,
        },
      ],
    });

    const populated = await ServiceRequest.findById(created._id)
      .populate('customer', 'name email area phone avatarColor')
      .populate({
        path: 'provider',
        populate: { path: 'user', select: 'name email area phone avatarColor' },
      });

    return res.status(201).json({
      request: populated,
      message: 'Job request sent! Waiting for provider confirmation.',
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to create job request' });
  }
});

// Customer or Provider gets their own job requests
router.get('/my', authenticate, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'customer') {
      filter = { customer: req.user._id };
    } else if (req.user.role === 'provider') {
      const provider = await Provider.findOne({ user: req.user._id });
      if (!provider) {
        return res.json({ requests: [] });
      }
      filter = { provider: provider._id };
    }

    const requests = await ServiceRequest.find(filter)
      .populate('customer', 'name email area phone avatarColor')
      .populate({
        path: 'provider',
        populate: { path: 'user', select: 'name email area phone avatarColor' },
      })
      .sort({ createdAt: -1 })
      .lean();

    const requestIds = requests.map((r) => r._id);
    const reviews = await Review.find({ serviceRequest: { $in: requestIds } }).lean();
    const reviewMap = new Map(reviews.map((rev) => [rev.serviceRequest.toString(), rev]));

    const enriched = requests.map((r) => ({
      ...r,
      review: reviewMap.get(r._id.toString()) || null,
    }));

    return res.json({ requests: enriched });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load job requests' });
  }
});

// Provider updates job status: requested -> accepted/rejected -> completed
router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('provider'),
  async (req, res) => {
    try {
      const { status, note = '' } = req.body;
      if (!['accepted', 'rejected', 'completed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status value' });
      }

      const provider = await Provider.findOne({ user: req.user._id });
      if (!provider) {
        return res.status(404).json({ message: 'Provider profile not found' });
      }

      const serviceRequest = await ServiceRequest.findById(req.params.id);
      if (!serviceRequest) {
        return res.status(404).json({ message: 'Job request not found' });
      }

      if (serviceRequest.provider.toString() !== provider._id.toString()) {
        return res.status(403).json({ message: 'You can only update your own assigned jobs' });
      }

      const allowed = VALID_TRANSITIONS[serviceRequest.status] || [];
      if (!allowed.includes(status)) {
        return res.status(400).json({
          message: `Cannot change status from "${serviceRequest.status}" to "${status}"`,
        });
      }

      serviceRequest.status = status;
      if (note.trim()) {
        serviceRequest.providerNote = note.trim();
      }
      if (status === 'completed') {
        serviceRequest.completedAt = new Date();
      }
      serviceRequest.statusHistory.push({
        status,
        note: note.trim() || `Status updated to ${status}`,
      });

      await serviceRequest.save();

      const updated = await ServiceRequest.findById(serviceRequest._id)
        .populate('customer', 'name email area phone avatarColor')
        .populate({
          path: 'provider',
          populate: { path: 'user', select: 'name email area phone avatarColor' },
        });

      return res.json({
        request: updated,
        message: `Job marked as ${status}`,
      });
    } catch (err) {
      return res.status(500).json({ message: err.message || 'Failed to update job status' });
    }
  }
);

// Customer withdraws/cancels a pending ('requested') job request
router.delete(
  '/:id',
  authenticate,
  authorizeRoles('customer'),
  async (req, res) => {
    try {
      const serviceRequest = await ServiceRequest.findById(req.params.id);
      if (!serviceRequest) {
        return res.status(404).json({ message: 'Job request not found' });
      }
      if (serviceRequest.customer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only cancel your own job requests' });
      }
      if (serviceRequest.status !== 'requested') {
        return res.status(400).json({
          message: 'Only pending ("requested") jobs can be cancelled',
        });
      }

      await serviceRequest.deleteOne();
      return res.json({ message: 'Job request cancelled' });
    } catch (err) {
      return res.status(500).json({ message: err.message || 'Failed to cancel request' });
    }
  }
);

export default router;
