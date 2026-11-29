import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Provider from './models/Provider.js';
import ServiceRequest from './models/ServiceRequest.js';
import Review from './models/Review.js';

dotenv.config();

async function seed() {
  await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fixnear');

  await Promise.all([
    Review.deleteMany({}),
    ServiceRequest.deleteMany({}),
    Provider.deleteMany({}),
    User.deleteMany({}),
  ]);

  const adminUser = await User.create({
    name: 'Vikram Sethi',
    email: 'admin@fixnear.in',
    password: 'Admin@123',
    role: 'admin',
    area: 'DLF Phase 1',
    phone: '+91 98110 11001',
    avatarColor: '#1B4332',
  });

  const customers = await User.create([
    {
      name: 'Ananya Rao',
      email: 'ananya@fixnear.in',
      password: 'Customer@123',
      role: 'customer',
      area: 'DLF Phase 1',
      phone: '+91 98110 22001',
      avatarColor: '#9C5E2D',
    },
    {
      name: 'Rohan Kulkarni',
      email: 'rohan@fixnear.in',
      password: 'Customer@123',
      role: 'customer',
      area: 'Sushant Lok 1',
      phone: '+91 98110 22002',
      avatarColor: '#2B4C7E',
    },
    {
      name: 'Meera Iyer',
      email: 'meera@fixnear.in',
      password: 'Customer@123',
      role: 'customer',
      area: 'Sector 56',
      phone: '+91 98110 22003',
      avatarColor: '#6B3E26',
    },
  ]);

  const providerSeeds = [
    {
      name: 'Arjun Menon',
      email: 'provider@fixnear.in',
      password: 'Provider@123',
      area: 'DLF Phase 1',
      phone: '+91 99100 33001',
      avatarColor: '#1B4332',
      category: 'Plumber',
      headline: 'Master Copper Piping & Concealed Leak Specialist',
      skills: ['Concealed Leak Detection', 'Copper & CPVC Fitting', 'Geyser Line', 'Pressure Pump'],
      hourlyRate: 549,
      visitFee: 149,
      experienceYears: 9,
      availability: 'Available Today',
      responseTimeMins: 15,
      verified: true,
      bio: '9+ years solving precision residential plumbing across DLF Phases & Golf Course Road without breaking tiles unnecessarily. Acoustic leak diagnostics and clean brass installations.',
      completedCount: 16,
      avgTarget: 4.9,
    },
    {
      name: 'Kabir Sharma',
      email: 'kabir.elec@fixnear.in',
      password: 'Provider@123',
      area: 'Sushant Lok 1',
      phone: '+91 99100 33002',
      avatarColor: '#243B53',
      category: 'Electrician',
      headline: 'Smart Home Wiring, MCB Panels & Inverter Architect',
      skills: ['MCB & DB Upgrades', 'EV Charger Setup', 'Smart Switches', 'Fault Tracing'],
      hourlyRate: 599,
      visitFee: 149,
      experienceYears: 8,
      availability: 'Available Today',
      responseTimeMins: 18,
      verified: true,
      bio: 'Licensed Class-A residential electrician serving Sushant Lok & Cyber City apartments with clean panel upgrades, surge protection, and architectural lighting automation.',
      completedCount: 14,
      avgTarget: 4.85,
    },
    {
      name: 'Nandini Krishnan',
      email: 'nandini.tutor@fixnear.in',
      password: 'Provider@123',
      area: 'DLF Phase 4',
      phone: '+91 99100 33003',
      avatarColor: '#9C5E2D',
      category: 'Tutor',
      headline: 'ICSE / CBSE & IB Maths + Physics Concept Mentor (Grades 8–12)',
      skills: ['Calculus & Algebra', 'Board Exam Prep', 'Olympiad Problem Solving', '1-on-1 Home Visits'],
      hourlyRate: 750,
      visitFee: 0,
      experienceYears: 7,
      availability: 'Available Today',
      responseTimeMins: 25,
      verified: true,
      bio: 'M.Sc. Physics graduate coaching students around DLF Phase 4 & Galleria Market with visual problem sheets and weekly diagnostic check-ins.',
      completedCount: 12,
      avgTarget: 5.0,
    },
    {
      name: 'Farhan Qureshi',
      email: 'farhan.wood@fixnear.in',
      password: 'Provider@123',
      area: 'Sector 56',
      phone: '+91 99100 33004',
      avatarColor: '#6B3E26',
      category: 'Carpenter',
      headline: 'Bespoke Joinery, Soft-Close Hinges & Modular Repair',
      skills: ['Modular Kitchen Alignment', 'Teak Door Restoration', 'Concealed Hinges', 'Custom Shelving'],
      hourlyRate: 499,
      visitFee: 129,
      experienceYears: 11,
      availability: 'Available Today',
      responseTimeMins: 22,
      verified: true,
      bio: 'Fine residential joinery and furniture restoration across Sector 56 & Golf Course Extension. Brings dust-extraction sanding and precision laser leveling.',
      completedCount: 10,
      avgTarget: 4.8,
    },
    {
      name: 'Suresh Nair',
      email: 'suresh.ac@fixnear.in',
      password: 'Provider@123',
      area: 'Sector 14',
      phone: '+91 99100 33005',
      avatarColor: '#1B4332',
      category: 'Appliance Tech',
      headline: 'Inverter AC, Front-Load Washer & Induction Diagnostics',
      skills: ['Split AC Jet Service', 'Gas Top-up & Leak Test', 'Front-Load Drum Bearing', 'PCB Repair'],
      hourlyRate: 520,
      visitFee: 149,
      experienceYears: 6,
      availability: 'Next-Day',
      responseTimeMins: 30,
      verified: true,
      bio: 'Factory-trained multi-brand appliance technician serving Sector 14 & Old Gurugram with transparent spare-part pricing and 90-day workmanship assurance.',
      completedCount: 8,
      avgTarget: 4.7,
    },
    {
      name: 'Devika Deshmukh',
      email: 'devika.tutor@fixnear.in',
      password: 'Provider@123',
      area: 'Golf Course Road',
      phone: '+91 99100 33006',
      avatarColor: '#7C4D2B',
      category: 'Tutor',
      headline: 'Full-Stack Coding, Python & Spoken English Coach',
      skills: ['Python & DSA', 'Web Dev Projects', 'IELTS Speaking', 'School CS'],
      hourlyRate: 800,
      visitFee: 0,
      experienceYears: 5,
      availability: 'Available Today',
      responseTimeMins: 20,
      verified: true,
      bio: 'Former software mentor helping students and professionals along Golf Course Road & DLF Phase 5 master practical coding logic and fluent communication.',
      completedCount: 7,
      avgTarget: 4.9,
    },
    {
      name: 'Ramesh Yadav',
      email: 'ramesh.plumb@fixnear.in',
      password: 'Provider@123',
      area: 'Sohna Road',
      phone: '+91 99100 33007',
      avatarColor: '#3A5A40',
      category: 'Plumber',
      headline: 'Bathroom Grouting, Mixer Valve & Overhead Tank Care',
      skills: ['Epoxy Grouting', 'Diverter Valve Fix', 'Motor & Float Valve', 'Drain Hydro-Clean'],
      hourlyRate: 449,
      visitFee: 99,
      experienceYears: 8,
      availability: 'Available Today',
      responseTimeMins: 20,
      verified: false,
      bio: 'Fast and tidy bathroom hardware upgrades, waterproofing touch-ups, and silent booster pump installations across Sohna Road & South City.',
      completedCount: 5,
      avgTarget: 4.6,
    },
    {
      name: 'Imran Siddiqui',
      email: 'imran.paint@fixnear.in',
      password: 'Provider@123',
      area: 'DLF Phase 2',
      phone: '+91 99100 33008',
      avatarColor: '#8A4F2A',
      category: 'Painter',
      headline: 'Limewash Texture, Damp-Proof Primer & Accent Finishes',
      skills: ['Limewash & Texture', 'Zero-VOC Interior', 'Damp Wall Treatment', 'Wood Polish'],
      hourlyRate: 580,
      visitFee: 149,
      experienceYears: 10,
      availability: 'Next-Day',
      responseTimeMins: 35,
      verified: true,
      bio: 'Architectural wall finishes across DLF Phase 2 & MG Road with drop-cloth floor protection, zero-splatter masking, and curated warm neutral palettes.',
      completedCount: 9,
      avgTarget: 4.8,
    },
    {
      name: 'Prakash Verma',
      email: 'prakash.elec@fixnear.in',
      password: 'Provider@123',
      area: 'South City 1',
      phone: '+91 99100 33009',
      avatarColor: '#2B4C7E',
      category: 'Electrician',
      headline: 'Ceiling Fan Balancing, Chandeliers & Earthing Audit',
      skills: ['Earthing & Voltage Check', 'Chandelier Mounting', 'Exhaust & Chimney', 'Concealed Wiring'],
      hourlyRate: 475,
      visitFee: 129,
      experienceYears: 5,
      availability: 'Available Today',
      responseTimeMins: 16,
      verified: true,
      bio: 'Punctual neighborhood electrician serving South City 1 & Sector 45 for safety audits, fixture installations, and clean concealed routing.',
      completedCount: 6,
      avgTarget: 4.7,
    },
  ];

  const reviewSnippetsByCategory = {
    Plumber: [
      {
        comment: 'Solved our concealed bathroom pipe seepage without breaking extra tiles. Neat brass fitting and zero leaks since.',
        tags: ['Clean Finish', 'Expert Diagnosis'],
      },
      {
        comment: 'Replaced our kitchen trap and pressure valve cleanly inside 45 minutes. Upfront rate, zero surprises.',
        tags: ['Punctual', 'Transparent Rate'],
      },
    ],
    Electrician: [
      {
        comment: 'Audited our entire distribution board, labeled every MCB clearly, and fixed our living room dimmer flicker.',
        tags: ['Safety First', 'Neat Wiring'],
      },
      {
        comment: 'Installed two smart switches and checked earthing voltage thoroughly before wrapping up.',
        tags: ['Punctual', 'Thorough Check'],
      },
    ],
    Tutor: [
      {
        comment: 'Broke down tough calculus and physics problems into clear visual steps. Confidence jumped within three sessions.',
        tags: ['Clear Concepts', 'Patient Mentor'],
      },
      {
        comment: 'Structured weekly practice sheets and mock tests tailored to board exam patterns. Always on time.',
        tags: ['Punctual', 'Result Focused'],
      },
    ],
    Carpenter: [
      {
        comment: 'Realigned all modular kitchen shutters with soft-close hinges and left zero sawdust behind.',
        tags: ['Spotless Cleanup', 'Precision Work'],
      },
      {
        comment: 'Restored our main teak door lock alignment smoothly using laser leveling. Fair pricing.',
        tags: ['Fair Pricing', 'Clean Finish'],
      },
    ],
    'Appliance Tech': [
      {
        comment: 'Jet-serviced both split ACs with proper floor protection and verified cooling pressure before leaving.',
        tags: ['Thorough Check', 'Polite'],
      },
      {
        comment: 'Diagnosed our front-load washer drum noise accurately and replaced the bearing on the same visit.',
        tags: ['Transparent Rate', 'Reliable'],
      },
    ],
    Painter: [
      {
        comment: 'Masked every baseboard and floor edge carefully before applying warm limewash texture. Zero splatter.',
        tags: ['Clean Finish', 'Spotless Cleanup'],
      },
      {
        comment: 'Treated damp bedroom wall patches and matched our cream alabaster shade seamlessly.',
        tags: ['Punctual', 'Color Match'],
      },
    ],
  };

  const createdProviders = [];

  for (let i = 0; i < providerSeeds.length; i += 1) {
    const p = providerSeeds[i];
    const u = await User.create({
      name: p.name,
      email: p.email,
      password: p.password,
      role: 'provider',
      area: p.area,
      phone: p.phone,
      avatarColor: p.avatarColor,
    });

    const prov = await Provider.create({
      user: u._id,
      category: p.category,
      headline: p.headline,
      skills: p.skills,
      area: p.area,
      hourlyRate: p.hourlyRate,
      visitFee: p.visitFee,
      experienceYears: p.experienceYears,
      availability: p.availability,
      responseTimeMins: p.responseTimeMins,
      bio: p.bio,
      verified: p.verified,
    });

    createdProviders.push({ prov, seed: p });

    for (let j = 0; j < p.completedCount; j += 1) {
      const cust = customers[(i + j) % customers.length];
      const daysAgo = (j + 1) * 3;
      const completedDate = new Date(Date.now() - daysAgo * 86400000);

      const reqDoc = await ServiceRequest.create({
        customer: cust._id,
        provider: prov._id,
        serviceTitle: `${p.skills[j % p.skills.length]}`,
        description: `Scheduled ${p.category.toLowerCase()} service for ${p.skills[j % p.skills.length]} in ${p.area}, Gurugram.`,
        area: p.area,
        address: `House ${(j + 2) * 14}, Block C, ${p.area}, Gurugram`,
        preferredDate: completedDate.toISOString().slice(0, 10),
        preferredSlot: 'Morning (9 AM - 12 PM)',
        quotedRate: p.hourlyRate,
        status: 'completed',
        providerNote: 'Completed and tested cleanly.',
        completedAt: completedDate,
        statusHistory: [
          { status: 'requested', note: 'Job request sent by customer', changedAt: completedDate },
          { status: 'accepted', note: 'Confirmed arrival slot', changedAt: completedDate },
          { status: 'completed', note: 'Completed and verified', changedAt: completedDate },
        ],
      });

      const rating = p.avgTarget >= 4.95 ? 5 : j % 5 === 4 ? 4 : 5;
      const pool = reviewSnippetsByCategory[p.category] || reviewSnippetsByCategory.Plumber;
      const snippet = pool[(i + j) % pool.length];

      await Review.create({
        serviceRequest: reqDoc._id,
        customer: cust._id,
        provider: prov._id,
        rating,
        comment: snippet.comment,
        tags: snippet.tags,
        createdAt: completedDate,
      });
    }
  }

  const ananya = customers[0];
  const rohan = customers[1];
  const arjun = createdProviders[0].prov;
  const kabir = createdProviders[1].prov;
  const nandini = createdProviders[2].prov;

  await ServiceRequest.create([
    {
      customer: ananya._id,
      provider: arjun._id,
      serviceTitle: 'Kitchen Under-Sink Brass Trap Replacement',
      description: 'Slow drip near the copper elbow joint under our oak sink counter. Looking for a clean permanent fix.',
      area: 'DLF Phase 1',
      address: 'C-42, Arjun Marg, DLF Phase 1, Gurugram',
      preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      preferredSlot: 'Morning (9 AM - 12 PM)',
      quotedRate: 549,
      urgency: 'Same-Day Express',
      status: 'requested',
      statusHistory: [{ status: 'requested', note: 'Job request sent by Ananya Rao' }],
    },
    {
      customer: rohan._id,
      provider: arjun._id,
      serviceTitle: 'Solar Geyser Pressure Valve Inspection',
      description: 'Hot water line pressure drops whenever kitchen tap is opened.',
      area: 'Sushant Lok 1',
      address: 'B-18, Sushant Lok Phase 1, Gurugram',
      preferredDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      preferredSlot: 'Afternoon (12 PM - 4 PM)',
      quotedRate: 549,
      status: 'accepted',
      providerNote: 'Will carry 1/2-inch brass NRV and pressure gauge.',
      statusHistory: [
        { status: 'requested', note: 'Job request sent by Rohan Kulkarni' },
        { status: 'accepted', note: 'Confirmed afternoon inspection slot' },
      ],
    },
    {
      customer: ananya._id,
      provider: kabir._id,
      serviceTitle: 'Study Room Warm Dimmer & Surge Guard Setup',
      description: 'Need 2 rotary dimmers installed and DB earthing checked.',
      area: 'DLF Phase 1',
      address: 'C-42, Arjun Marg, DLF Phase 1, Gurugram',
      preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      preferredSlot: 'Evening (4 PM - 8 PM)',
      quotedRate: 599,
      status: 'accepted',
      providerNote: 'Confirmed for 5:30 PM arrival.',
      statusHistory: [
        { status: 'requested', note: 'Job request sent by Ananya Rao' },
        { status: 'accepted', note: 'Confirmed for 5:30 PM arrival' },
      ],
    },
    {
      customer: ananya._id,
      provider: nandini._id,
      serviceTitle: 'Grade 10 Trigonometry Intensive Session',
      description: 'Two-hour home revision session covering identities and heights & distances.',
      area: 'DLF Phase 1',
      address: 'C-42, Arjun Marg, DLF Phase 1, Gurugram',
      preferredDate: new Date().toISOString().slice(0, 10),
      preferredSlot: 'Evening (4 PM - 8 PM)',
      quotedRate: 750,
      status: 'completed',
      providerNote: 'Shared practice worksheet and formula summary.',
      completedAt: new Date(),
      statusHistory: [
        { status: 'requested', note: 'Booked revision session' },
        { status: 'accepted', note: 'Confirmed evening slot' },
        { status: 'completed', note: 'Session completed' },
      ],
    },
  ]);

  console.log('FixNear Gurugram seed completed:');
  console.log(`- Admin: ${adminUser.email} / Admin@123`);
  console.log('- Customer demo: ananya@fixnear.in / Customer@123');
  console.log('- Provider demo: provider@fixnear.in / Provider@123');
  console.log(`- Total Gurugram providers seeded: ${createdProviders.length}`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
