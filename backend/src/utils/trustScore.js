import mongoose from 'mongoose';
import Provider from '../models/Provider.js';

/**
 * Aggregates every matching provider with:
 * - averageRating (from Review collection)
 * - reviewCount (from Review collection)
 * - completedJobs (from ServiceRequest collection where status === 'completed')
 * - activeJobs (from ServiceRequest collection where status === 'accepted')
 * - trustScore (0-100 composite index derived from avgRating + completedJobs)
 */
export async function aggregateProviders({
  match = {},
  sortBy = 'trust',
  minTrust = 0,
  limit = 50,
} = {}) {
  const sortMap = {
    trust: { trustScore: -1, completedJobs: -1, averageRating: -1 },
    rating: { averageRating: -1, completedJobs: -1 },
    jobs: { completedJobs: -1, averageRating: -1 },
    rate_asc: { hourlyRate: 1, trustScore: -1 },
    rate_desc: { hourlyRate: -1, trustScore: -1 },
  };

  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'userDoc',
      },
    },
    { $unwind: '$userDoc' },
    {
      $lookup: {
        from: 'reviews',
        localField: '_id',
        foreignField: 'provider',
        as: 'reviews',
      },
    },
    {
      $lookup: {
        from: 'servicerequests',
        let: { providerId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$provider', '$$providerId'] } } },
          {
            $group: {
              _id: null,
              completedJobs: {
                $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
              },
              acceptedJobs: {
                $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] },
              },
              totalRequests: { $sum: 1 },
            },
          },
        ],
        as: 'jobStats',
      },
    },
    {
      $addFields: {
        reviewCount: { $size: '$reviews' },
        rawAverageRating: {
          $cond: [
            { $gt: [{ $size: '$reviews' }, 0] },
            { $avg: '$reviews.rating' },
            0,
          ],
        },
        completedJobs: {
          $ifNull: [{ $arrayElemAt: ['$jobStats.completedJobs', 0] }, 0],
        },
        acceptedJobs: {
          $ifNull: [{ $arrayElemAt: ['$jobStats.acceptedJobs', 0] }, 0],
        },
        totalRequests: {
          $ifNull: [{ $arrayElemAt: ['$jobStats.totalRequests', 0] }, 0],
        },
      },
    },
    {
      $addFields: {
        averageRating: { $round: ['$rawAverageRating', 1] },
        // Trust score out of 100: up to 70 pts from average rating + up to 30 pts from completed jobs
        trustScore: {
          $round: [
            {
              $min: [
                100,
                {
                  $add: [
                    { $multiply: [{ $divide: ['$rawAverageRating', 5] }, 70] },
                    { $min: ['$completedJobs', 30] },
                  ],
                },
              ],
            },
            0,
          ],
        },
      },
    },
    {
      $project: {
        category: 1,
        headline: 1,
        skills: 1,
        area: 1,
        hourlyRate: 1,
        visitFee: 1,
        experienceYears: 1,
        availability: 1,
        responseTimeMins: 1,
        bio: 1,
        verified: 1,
        createdAt: 1,
        averageRating: 1,
        reviewCount: 1,
        completedJobs: 1,
        acceptedJobs: 1,
        totalRequests: 1,
        trustScore: 1,
        user: {
          _id: '$userDoc._id',
          name: '$userDoc.name',
          email: '$userDoc.email',
          area: '$userDoc.area',
          phone: '$userDoc.phone',
          avatarColor: '$userDoc.avatarColor',
        },
      },
    },
  ];

  if (Number(minTrust) > 0) {
    pipeline.push({ $match: { trustScore: { $gte: Number(minTrust) } } });
  }

  pipeline.push({ $sort: sortMap[sortBy] || sortMap.trust });
  pipeline.push({ $limit: Number(limit) || 50 });

  return Provider.aggregate(pipeline);
}

export async function getAggregatedProviderById(providerId) {
  if (!mongoose.Types.ObjectId.isValid(providerId)) return null;
  const results = await aggregateProviders({
    match: { _id: new mongoose.Types.ObjectId(providerId) },
    limit: 1,
  });
  return results[0] || null;
}

export async function getAggregatedProviderByUserId(userId) {
  if (!mongoose.Types.ObjectId.isValid(userId)) return null;
  const results = await aggregateProviders({
    match: { user: new mongoose.Types.ObjectId(userId) },
    limit: 1,
  });
  return results[0] || null;
}
