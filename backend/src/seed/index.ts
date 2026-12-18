import type { Payload } from 'payload'

/* eslint-disable @typescript-eslint/no-explicit-any */

const text = (t: string) => ({
  type: 'text',
  text: t,
  format: 0,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const para = (t: string) => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  textStyle: '',
  children: [text(t)],
})
const h2 = (t: string) => ({
  type: 'heading',
  tag: 'h2',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children: [text(t)],
})
const doc = (...children: any[]) => ({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children },
})

const services = [
  {
    title: 'Web Development',
    eyebrow: 'Digital development',
    summary:
      'Fast, beautiful websites and web apps that win customers, with a login so your team can update every word themselves.',
    tags: ['Web design', 'E-commerce', 'Web apps', 'Landing pages'],
    icon: 'window',
    order: 1,
  },
  {
    title: 'Custom Software & SaaS',
    eyebrow: 'Software engineering',
    summary:
      'From internal tools and dashboards to full SaaS platforms, we engineer software that simplifies your operations and grows with you.',
    tags: ['SaaS platforms', 'CRM', 'Dashboards', 'APIs'],
    icon: 'command',
    order: 2,
  },
  {
    title: 'POS Systems',
    eyebrow: 'Retail & hospitality',
    summary:
      'Point-of-sale for shops, pharmacies and restaurants: e-invoicing that meets your tax authority (such as ZRA Smart Invoice), stock control and mobile money at the till.',
    tags: ['Tax e-invoicing', 'Stock control', 'Multi-branch', 'Mobile money & card'],
    icon: 'receipt',
    order: 3,
  },
  {
    title: 'ERP & Business Systems',
    eyebrow: 'Operations',
    summary:
      'One system for sales, inventory, accounts, HR and payroll, connected to your tax authority so invoices and records stay compliant.',
    tags: ['Inventory', 'Accounting', 'HR & payroll', 'Odoo'],
    icon: 'grid',
    order: 4,
  },
  {
    title: 'AI & Automation',
    eyebrow: 'Intelligent technology',
    summary:
      'WhatsApp chatbots that take orders and answer customers, AI agents and automated reports that save your team hours every week.',
    tags: ['WhatsApp bots', 'AI agents', 'LLM integration', 'Workflows'],
    icon: 'bot',
    order: 5,
  },
  {
    title: 'Payments & Integrations',
    eyebrow: 'Fintech',
    summary:
      'Accept mobile money (MTN MoMo, Airtel Money and more), cards and online payments on your website, app or POS, and connect the tools you already use.',
    tags: ['Mobile money', 'Card payments', 'APIs', 'Reconciliation'],
    icon: 'wallet',
    order: 6,
  },
  {
    title: 'Data Protection & Security',
    eyebrow: 'Compliance',
    summary:
      "Systems built around data-protection laws such as GDPR and Zambia's Data Protection Act: secure hosting, backups, access controls and help with registration.",
    tags: ['Privacy laws', 'Backups', 'Access control', 'Hosting'],
    icon: 'shield',
    order: 7,
  },
]

const faqs = [
  [
    'How much does a website cost?',
    'Ready-made templates have fixed prices in our store. Custom websites, POS and ERP systems are quoted after a short call about what you need.',
  ],
  [
    'How long does a project take?',
    'A template site is usually live within a week. Custom websites take about 3 to 6 weeks, and POS or ERP projects depend on the number of branches and integrations.',
  ],
  [
    'Is your POS ready for tax e-invoicing?',
    'Yes. Our POS and ERP systems connect to tax e-invoicing systems such as ZRA Smart Invoice, so every receipt is compliant and your business customers can claim their VAT.',
  ],
  [
    'Can my customers pay with mobile money?',
    'Yes. We connect MTN MoMo, Airtel Money, Zamtel Money and card payments to websites, apps and POS systems.',
  ],
  [
    'Can I update the website myself?',
    'Yes. Every site comes with a simple login where you edit text, images, prices and pages, preview the changes and press Publish.',
  ],
  [
    'Do you provide domain and hosting?',
    'We can register your domain, including .co.zm addresses, set up business email and host your site with backups and monitoring.',
  ],
  [
    'Can I request changes after delivery?',
    'Yes. Every project includes a round of changes after launch, and we offer monthly support plans for ongoing updates.',
  ],
]

const sampleTestimonials = [
  {
    quote:
      'Sample testimonial. Replace this with real words from your first happy client in Admin → Testimonials.',
    name: 'Sample client',
    role: 'Owner',
    company: 'Their business',
  },
  {
    quote:
      'Sample testimonial. A short, specific quote works best: what changed for their business after working with you.',
    name: 'Sample client',
    role: 'Operations manager',
    company: 'Their company',
  },
  {
    quote: 'Sample testimonial. Add as many as you like; they switch automatically, one at a time.',
    name: 'Sample client',
    role: 'Founder',
    company: 'Their startup',
  },
]

const templates = [
  {
    name: 'Safari Lodge',
    category: 'Hospitality',
    price: 2500,
    badge: 'Popular',
    coverTitle: 'Stay where|the wild is.',
    style: 'sage',
    description: 'Rooms, rates, gallery and booking enquiries for lodges and guesthouses.',
  },
  {
    name: 'Grace Church',
    category: 'Church',
    price: 1500,
    coverTitle: 'Come as|you are.',
    style: 'lilac',
    description: 'Service times, sermons, events and online giving with mobile money.',
  },
  {
    name: 'Bright Academy',
    category: 'School',
    price: 2000,
    badge: 'New',
    coverTitle: 'Learning|that lasts.',
    style: 'sky',
    description: 'Admissions, fees, news and a parents corner for private schools.',
  },
  {
    name: 'Glow Salon',
    category: 'Beauty',
    price: 1200,
    coverTitle: 'Made to|shine.',
    style: 'peach',
    description: 'Services, price list, gallery and WhatsApp booking for salons and spas.',
  },
  {
    name: 'Nshima & Co.',
    category: 'Restaurant',
    price: 1500,
    coverTitle: 'Taste of|home.',
    style: 'sand',
    description: 'Menu, opening hours, location and WhatsApp orders for restaurants.',
  },
  {
    name: 'CarePlus Pharmacy',
    category: 'Health',
    price: 1800,
    coverTitle: 'Care,|close by.',
    style: 'midnight',
    description: 'Branches, product categories and prescription enquiries for pharmacies.',
  },
]

const projects = [
  {
    title: 'E-invoicing POS for a pharmacy chain',
    client: 'Concept project',
    category: 'POS System',
    year: '2026',
    summary:
      'A multi-branch POS concept: tax-compliant e-invoices, batch and expiry tracking, and mobile money at the till.',
    highlights: ['Tax e-invoicing', 'Expiry alerts', 'Multi-branch'],
    style: 'midnight',
  },
  {
    title: 'WhatsApp ordering bot for a restaurant',
    client: 'Concept project',
    category: 'AI & Automation',
    year: '2026',
    summary:
      'Customers browse the menu, order and pay with mobile money inside WhatsApp; the kitchen gets a live ticket.',
    highlights: ['WhatsApp', 'Mobile money', 'Kitchen display'],
    style: 'peach',
  },
  {
    title: 'Booking website for a safari lodge',
    client: 'Concept project',
    category: 'Web Development',
    year: '2026',
    summary:
      'A fast, image-led website with room rates, availability enquiries and a gallery the owner updates himself.',
    highlights: ['Bookings', 'Editable CMS', 'Fast on mobile'],
    style: 'sage',
  },
]

const dashboardData = {
  tabs: [{ label: 'Sales' }, { label: 'Stock' }, { label: 'Smart Invoice' }],
  filterLabel: 'Today ▾',
  currency: 'K',
  totalLabel: "Today's sales",
  total: 48250,
  ringPercent: 98,
  ringLabel: 'receipts synced for tax',
  chartTitle: 'This week',
  chartChange: '+18%',
  chart: [
    { label: 'Mon', value: 42 },
    { label: 'Tue', value: 55 },
    { label: 'Wed', value: 48 },
    { label: 'Thu', value: 66 },
    { label: 'Fri', value: 58 },
    { label: 'Sat', value: 82 },
    { label: 'Sun', value: 74 },
  ],
  listTitle: 'Latest receipts',
  listBadge: 'Live',
  rows: [
    { ref: '#20481', detail: 'MTN MoMo', amount: 'K 1,240', badge: 'Tax ✓' },
    { ref: '#20480', detail: 'Card', amount: 'K 560', badge: 'Tax ✓' },
    { ref: '#20479', detail: 'Airtel Money', amount: 'K 2,315', badge: 'Tax ✓' },
    { ref: '#20478', detail: 'Cash', amount: 'K 95', badge: 'Tax ✓' },
  ],
}

const processBlock = {
  blockType: 'process',
  theme: 'dark',
  eyebrow: 'How we work',
  title: 'From idea',
  accent: 'to impact.',
  intro: 'Great products are built through a thoughtful process, one step at a time.',
  steps: [
    {
      icon: 'spark',
      title: 'Discover',
      kicker: 'First, we listen.',
      description:
        'We learn your goals, customers and daily operations before deciding what needs to be built.',
      points: [{ text: 'Project discussion' }, { text: 'Goal setting' }, { text: 'Requirements' }],
    },
    {
      icon: 'diamond',
      title: 'Design',
      kicker: 'Then, we shape it.',
      description:
        'Clear layouts and flows you can click through and approve before a line of code is written.',
      points: [{ text: 'Wireframes' }, { text: 'Visual design' }, { text: 'Prototype' }],
    },
    {
      icon: 'command',
      title: 'Develop',
      kicker: 'Now, we build.',
      description:
        'Clean, fast and secure code, with payments, tax systems and the tools you use connected properly.',
      points: [{ text: 'Development' }, { text: 'Integrations' }, { text: 'Testing' }],
    },
    {
      icon: 'arrow',
      title: 'Deliver',
      kicker: "Ready for what's next.",
      description:
        'We launch, train your team and stay on hand so you can move forward with confidence.',
      points: [{ text: 'Launch' }, { text: 'Training' }, { text: 'Support' }],
    },
  ],
}

/** Every page ends with this: the headline on one side, the contact form on the other. */
const ctaBlock = {
  blockType: 'contact',
  theme: 'dark',
  eyebrow: "Let's create something",
  title: "Let's build",
  accent: "what's next.",
  intro:
    'Tell us about your business and we will suggest the simplest way to grow it with technology.',
  directKicker: 'Your next big idea',
  directText: 'Starts with a conversation.',
  showDetails: true,
}

const projectTypes = [
  'Website',
  'POS system',
  'ERP / business system',
  'AI & automation',
  'Mobile money integration',
  'Website template',
  'Something else',
]
const budgets = [
  'Under K10,000',
  'K10,000 – K50,000',
  'K50,000 – K150,000',
  'Above K150,000',
  'Not sure yet',
]

const pages = [
  {
    title: 'Home',
    slug: 'home',
    meta: {
      title: 'Mosi Digital: Websites, Software, POS, ERP & AI Automation',
      description:
        'Mosi Digital designs and builds websites, custom software, POS systems with tax e-invoicing, ERP and WhatsApp/AI automation for growing businesses.',
    },
    layout: [
      {
        blockType: 'hero',
        theme: 'dark',
        title: 'We build the future',
        accent: 'of business.',
        intro:
          'Websites, custom software, POS, ERP and AI automation that make your business faster, compliant and ready to grow.',
        primaryCta: { label: 'Start a project', href: '/contact' },
        secondaryCta: { label: 'Explore services', href: '/services' },
        footLeft: 'Scroll ↓',
        footRight: 'Web · Software · POS · ERP · AI',
        showStreaks: true,
      },
      {
        blockType: 'story',
        theme: 'light',
        eyebrow: 'About us',
        text: 'We believe *technology should feel simple.* We turn ambitious ideas into clear websites, smart systems and automation that help businesses sell more, stay compliant and serve customers better, every single day.',
      },
      {
        blockType: 'testimonials',
        theme: 'light',
        eyebrow: 'What clients say',
        seconds: 6,
      },
      {
        blockType: 'servicesList',
        theme: 'lavender',
        eyebrow: 'What we do',
        title: 'We design. We build.',
        accent: 'We automate.',
        intro:
          'From the first pixel to intelligent automation, we build digital solutions that help ambitious ideas become reality.',
        layout: 'grid',
      },
      {
        blockType: 'dashboard',
        theme: 'blue',
        eyebrow: 'Built for growth',
        title: 'Every sale.',
        accent: 'Every receipt. Live.',
        intro:
          'Our dashboards show sales, stock and invoicing status across all your branches, on your phone.',
        ...dashboardData,
      },
      processBlock,
      {
        blockType: 'projectsGrid',
        theme: 'light',
        eyebrow: 'Selected work',
        title: 'Ideas we are',
        accent: 'proud to build.',
        limit: 3,
      },
      {
        blockType: 'faq',
        theme: 'sky',
        eyebrow: 'Got questions?',
        title: 'Good questions.',
        accent: 'Clear answers.',
        intro: 'Everything you need to know before bringing your next big idea to life.',
        limit: 5,
      },
      ctaBlock,
    ],
  },
  {
    title: 'Services',
    slug: 'services',
    meta: {
      title: 'Web, Software, POS, ERP & AI Services',
      description:
        'Seven services under one roof: websites and web apps, custom software and SaaS, POS with e-invoicing, ERP, AI and WhatsApp automation, payments and data protection.',
    },
    layout: [
      {
        blockType: 'pageHeader',
        theme: 'lavender',
        eyebrow: 'Services',
        title: 'We build.',
        accent: 'We innovate.',
        intro:
          'From the first pixel to intelligent automation, we build digital solutions that help ambitious ideas become reality.',
      },
      { blockType: 'servicesList', theme: 'lavender', layout: 'rows' },
      {
        blockType: 'dashboard',
        theme: 'blue',
        eyebrow: 'See it working',
        title: 'Your business,',
        accent: 'on one screen.',
        intro: 'Sales, stock and invoicing status for every branch, updated live.',
        ...dashboardData,
      },
      ctaBlock,
    ],
  },
  {
    title: 'Templates',
    slug: 'templates',
    meta: {
      title: 'Ready-Made Website Templates',
      description:
        'Fixed-price website templates for lodges, churches, schools, salons, restaurants and pharmacies, each with a simple login so you can update the content yourself.',
    },
    layout: [
      {
        blockType: 'pageHeader',
        theme: 'light',
        eyebrow: 'The template store',
        title: 'Websites for every',
        accent: 'kind of business.',
        intro: 'Choose a ready-made website, add your details and go live within days.',
      },
      { blockType: 'templatesStore', theme: 'light' },
      ctaBlock,
    ],
  },
  {
    title: 'Work',
    slug: 'work',
    meta: {
      title: 'Work: POS, WhatsApp Bot & Website Concepts',
      description:
        'Concept projects showing how we approach an e-invoicing POS for a pharmacy chain, WhatsApp ordering for a restaurant and a booking website for a safari lodge.',
    },
    layout: [
      {
        blockType: 'pageHeader',
        theme: 'light',
        eyebrow: 'Work',
        title: 'Ideas we are',
        accent: 'proud to build.',
        intro: 'A look at the systems and websites we design for growing businesses.',
      },
      { blockType: 'projectsGrid', theme: 'light', limit: 12 },
      ctaBlock,
    ],
  },
  {
    title: 'About',
    slug: 'about',
    meta: {
      title: 'About Us: A Digital Studio in Lusaka, Zambia',
      description:
        'Who we are: a digital studio in Lusaka, Zambia that designs, builds and automates websites, software and business systems for companies of every size.',
    },
    layout: [
      {
        blockType: 'pageHeader',
        theme: 'lavender',
        eyebrow: 'About us',
        title: 'Not just websites.',
        accent: 'Building what comes next.',
        intro:
          'We are a digital-first creative studio focused on turning ambitious ideas into meaningful digital experiences.',
      },
      {
        blockType: 'story',
        theme: 'light',
        eyebrow: 'Our perspective',
        text: 'Good ideas deserve *great execution.* From the first conversation to the final experience, every decision is guided by one goal: making your idea work in the real world, for real customers.',
      },
      processBlock,
      {
        blockType: 'features',
        theme: 'light',
        eyebrow: 'What sets us apart',
        title: 'Four reasons.',
        accent: 'One vision.',
        items: [
          {
            icon: 'spark',
            title: 'Built around your vision.',
            text: 'Every project starts with understanding your goals. We shape the solution around what you actually need.',
          },
          {
            icon: 'command',
            title: 'Technology that works.',
            text: 'Modern tools and careful development come together to create reliable digital experiences.',
          },
          {
            icon: 'diamond',
            title: 'Design with purpose.',
            text: 'Clear layouts, smooth experiences and details that make your product memorable.',
          },
          {
            icon: 'arrow',
            title: 'Made to move forward.',
            text: 'We think beyond launch, building solutions that grow with your ideas and your business.',
          },
        ],
      },
      {
        blockType: 'features',
        theme: 'lavender',
        eyebrow: 'Our values',
        title: 'The future is built,',
        accent: 'not waited for.',
        items: [
          {
            icon: 'star',
            title: 'Think beyond ordinary.',
            text: 'We look past standard solutions to create digital experiences with a clear purpose.',
          },
          {
            icon: 'grid',
            title: 'Build with intention.',
            text: 'Every feature and design decision should solve a real problem.',
          },
          {
            icon: 'bot',
            title: 'Keep evolving.',
            text: 'Technology never stands still. Neither should the experiences we create.',
          },
        ],
      },
      {
        // Plain facts about the business, written so people, search engines and AI assistants
        // can tell exactly who we are, what we do, who we serve and where we are.
        blockType: 'richText',
        theme: 'light',
        content: doc(
          h2('Mosi Digital at a glance'),
          para(
            'Mosi Digital is a digital studio based in Lusaka, Zambia. We design, build and automate technology for businesses of every size, in Zambia and beyond.',
          ),
          para(
            'What we do: websites and web apps, custom software and SaaS platforms, point-of-sale (POS) systems with tax e-invoicing, ERP systems, AI and WhatsApp automation, payment integrations and data protection.',
          ),
          para(
            'Who we work with: shops, pharmacies, restaurants, lodges, schools, churches and growing companies that want to sell more, stay compliant and serve their customers better.',
          ),
          para(
            'How we work: four steps (discover, design, develop and deliver), and every website comes with a login so your team can update it without calling us.',
          ),
        ),
      },
      ctaBlock,
    ],
  },
  {
    title: 'FAQ',
    slug: 'faq',
    meta: {
      title: 'FAQ: Pricing, Timelines, E-invoicing & Hosting',
      description:
        'Straight answers on what a website costs, how long projects take, POS systems ready for ZRA Smart Invoice, mobile money payments, hosting and support.',
    },
    layout: [
      {
        blockType: 'faq',
        theme: 'light',
        eyebrow: 'Got questions?',
        title: 'Good questions.',
        accent: 'Clear answers.',
        intro: 'Everything you need to know before bringing your next big idea to life.',
        limit: 50,
      },
      ctaBlock,
    ],
  },
  {
    title: 'Blog',
    slug: 'blog',
    meta: {
      title: 'Blog: Tax Compliance, Payments & Automation',
      description:
        'Plain-language guides on e-invoicing and tax compliance, mobile money and card payments, automation and growing a business online.',
    },
    layout: [
      {
        blockType: 'pageHeader',
        theme: 'lavender',
        eyebrow: 'Blog',
        title: 'Notes on building',
        accent: "what's next.",
        intro: 'Guides on tax compliance, payments, automation and growing a business online.',
      },
      {
        blockType: 'postsList',
        theme: 'light',
        limit: 12,
        labels: { readMore: 'Read article', empty: 'No posts yet.' },
      },
    ],
  },
  {
    title: 'Contact',
    slug: 'contact',
    meta: {
      title: 'Contact Us: Start a Project',
      description:
        'Tell us about your website, software, POS, ERP or automation idea and we will get back to you within one working day.',
    },
    layout: [
      {
        blockType: 'contact',
        theme: 'dark',
        eyebrow: "Let's create something",
        title: 'Have an idea?',
        accent: "Let's make it real.",
        intro:
          "Tell us what you're imagining. Whether it's a website, a POS system, automation or something entirely different, we'd love to hear about it.",
        showDetails: true,
        directKicker: 'Your next big idea',
        directText: 'Starts with a conversation.',
      },
    ],
  },
]

export async function seed(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'pages', overrideAccess: true })
  if (totalDocs > 0) return

  payload.logger.info('Seeding starter content…')

  await payload.updateGlobal({
    slug: 'settings',
    data: {
      siteName: 'Mosi Digital',
      tagline:
        'Turning ideas into meaningful digital experiences. We design, develop and automate technology for what comes next.',
      nav: [
        { label: 'Home', href: '/' },
        { label: 'Services', href: '/services' },
        { label: 'Templates', href: '/templates' },
        { label: 'Work', href: '/work' },
        { label: 'About', href: '/about' },
        { label: 'FAQ', href: '/faq' },
      ],
      ctaLabel: "Let's talk",
      ctaHref: '/contact',
      email: 'hello@example.com',
      phone: '+260 97 000 0000',
      whatsapp: '260970000000',
      address: 'Lusaka, Zambia',
      socials: [
        { label: 'Instagram', href: 'https://instagram.com' },
        { label: 'LinkedIn', href: 'https://linkedin.com' },
      ],
      footerTitle: "Let's build",
      footerAccent: "what's next.",
      footerButtonLabel: 'Start a project',
      footerButtonHref: '/contact',
      footerExploreTitle: 'Explore',
      footerServicesTitle: 'What we do',
      footerConnectTitle: "Let's connect",
      footerExtraLinks: [{ label: 'Blog', href: '/blog' }],
      footerWhatsappLabel: 'WhatsApp ↗',
      copyright: '© {year} {site}. All rights reserved.',
      currency: 'K',
      palette: 'forest',
      footerShowHeadline: false,
      formProjectTypes: projectTypes.map((label) => ({ label })),
      formBudgets: budgets.map((label) => ({ label })),
      blogBackLabel: '← All articles',
      blogPath: '/blog',
      notFoundTitle: 'Page not',
      notFoundAccent: 'found.',
      notFoundText: 'The page you are looking for has moved or never existed.',
      notFoundButton: 'Back home',
      skipLabel: 'Skip to content',
      menuLabel: 'Menu',
      previewBarLabel: 'Viewing draft · Exit preview',
    } as any,
  })

  for (const s of services) {
    await payload.create({
      collection: 'services',
      data: { ...s, tags: s.tags.map((label) => ({ label })), featured: true } as any,
    })
  }
  // Clearly marked samples so the carousel can be seen working. Replace them with real client words.
  for (const [i, t] of sampleTestimonials.entries()) {
    await payload.create({ collection: 'testimonials', data: { ...t, order: i + 1 } })
  }
  for (const [i, [question, answer]] of faqs.entries()) {
    await payload.create({ collection: 'faqs', data: { question, answer, order: i + 1 } })
  }
  for (const [i, t] of templates.entries()) {
    await payload.create({ collection: 'templates', data: { ...t, order: i + 1 } as any })
  }
  for (const [i, p] of projects.entries()) {
    await payload.create({
      collection: 'projects',
      data: {
        ...p,
        highlights: p.highlights.map((text) => ({ text })),
        isConcept: true,
        order: i + 1,
      } as any,
    })
  }
  for (const page of pages) {
    await payload.create({ collection: 'pages', data: { ...page, _status: 'published' } as any })
  }
  await payload.create({
    collection: 'posts',
    data: {
      title: 'What ZRA Smart Invoice means for your shop',
      slug: 'zra-smart-invoice-for-your-shop',
      publishedDate: new Date().toISOString(),
      category: 'tax-compliance',
      excerpt:
        'A plain-language guide to Smart Invoice, who it affects and how a connected POS keeps you compliant.',
      content: doc(
        para(
          'Smart Invoice is the Zambia Revenue Authority (ZRA) electronic invoicing system. Each invoice or receipt is sent to ZRA as it is issued, validated, and given a unique identifier and QR code, so both you and ZRA can verify the sale. It replaced the older Electronic Fiscal Devices (EFDs).',
        ),
        h2('Who has to use it?'),
        para(
          'All VAT-registered businesses in Zambia have had to issue invoices through Smart Invoice since July 2024. Check the current rules for your business with ZRA or your tax adviser.',
        ),
        h2('Why it matters for your customers'),
        para(
          'Since 1 January 2025, business customers can only claim input VAT on invoices issued through Smart Invoice (VAT (Amendment) Act No. 23 of 2024). A compliant receipt is now part of good customer service.',
        ),
        h2('How a connected POS helps'),
        para(
          'A POS that talks to Smart Invoice issues the fiscal receipt automatically at the till, so your staff do not need a second system and your records stay complete.',
        ),
        para('Source: Zambia Revenue Authority, www.zra.org.zm. This article is general information, not tax advice.'),
      ),
      _status: 'published',
    } as any,
  })

  payload.logger.info('Starter content ready.')
}
