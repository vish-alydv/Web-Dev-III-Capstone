import express from 'express';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import { authenticate } from '../middleware/auth.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';
import { getAggregatedProviderByUserId } from '../utils/trustScore.js';

const router = express.Router();

const AVATAR_PALETTE = ['#1B4332', '#9C5E2D', '#2B4C7E', '#6B3E26', '#3A5A40'];

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    area: user.area,
    phone: user.phone,
    avatarColor: user.avatarColor,
    createdAt: user.createdAt,
  };
}

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'customer',
      area = 'DLF Phase 1',
      phone = '',
      // Provider-specific fields
      category = 'Plumber',
      headline = '',
      skills = [],
      hourlyRate = 450,
      visitFee = 149,
      experienceYears = 3,
      bio = '',
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const safeRole = ['customer', 'provider'].includes(role) ? role : 'customer';

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const avatarColor = AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)];

    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: safeRole,
      area: area.trim() || 'DLF Phase 1',
      phone: phone.trim(),
      avatarColor,
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshTokens = [refreshToken];
    await user.save();

    let providerProfile = null;
    if (safeRole === 'provider') {
      const normalizedSkills = Array.isArray(skills)
        ? skills.map((s) => s.trim()).filter(Boolean)
        : String(skills || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

      const createdProvider = await Provider.create({
        user: user._id,
        category,
        headline: headline.trim() || `Certified ${category} in ${user.area}`,
        skills: normalizedSkills.length ? normalizedSkills : [category, 'Diagnostics', 'Repair'],
        area: user.area,
        hourlyRate: Number(hourlyRate) || 450,
        visitFee: Number(visitFee) >= 0 ? Number(visitFee) : 149,
        experienceYears: Number(experienceYears) || 2,
        bio: bio.trim() || `Reliable local ${category.toLowerCase()} serving ${user.area} and nearby neighborhoods.`,
      });
      providerProfile = await getAggregatedProviderByUserId(user._id);
      if (!providerProfile) providerProfile = createdProvider;
    }

    return res.status(201).json({
      accessToken,
      refreshToken,
      user: sanitizeUser(user),
      providerProfile,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      '+password +refreshTokens'
    );
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
    await user.save();

    let providerProfile = null;
    if (user.role === 'provider') {
      providerProfile = await getAggregatedProviderByUserId(user._id);
    }

    return res.json({
      accessToken,
      refreshToken,
      user: sanitizeUser(user),
      providerProfile,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Login failed' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.sub).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      return res.status(401).json({ message: 'Refresh token revoked or invalid' });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    user.refreshTokens = [
      ...user.refreshTokens.filter((t) => t !== refreshToken).slice(-4),
      newRefreshToken,
    ];
    await user.save();

    return res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
});

router.post('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      try {
        const decoded = verifyRefreshToken(refreshToken);
        await User.findByIdAndUpdate(decoded.sub, {
          $pull: { refreshTokens: refreshToken },
        });
      } catch {
        // Token may already be expired; ignore on logout
      }
    }
    return res.json({ message: 'Logged out successfully' });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Logout failed' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  let providerProfile = null;
  if (req.user.role === 'provider') {
    providerProfile = await getAggregatedProviderByUserId(req.user._id);
  }
  return res.json({
    user: sanitizeUser(req.user),
    providerProfile,
  });
});

export default router;
