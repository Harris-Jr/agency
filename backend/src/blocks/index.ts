import type { Block, Field } from 'payload'

/* -------------------------------------------------------------------------- */
/* Shared fields                                                              */
/* -------------------------------------------------------------------------- */

const themeField = (defaultValue = 'light'): Field => ({
  name: 'theme',
  type: 'select',
  defaultValue,
  required: true,
  admin: {
    description:
      'Background colour of this section. Each section fades in from the colour of the one above it.',
  },
  options: [
    { label: 'Dark navy', value: 'dark' },
    { label: 'Light', value: 'light' },
    { label: 'Lavender', value: 'lavender' },
    { label: 'Sky blue', value: 'sky' },
    { label: 'Deep blue', value: 'blue' },
  ],
})

/** Small label, headline, italic accent line and intro used by most sections. */
const heading = (theme = 'light'): Field[] => [
  themeField(theme),
  { name: 'eyebrow', type: 'text', admin: { description: 'Small label above the headline' } },
  { name: 'title', type: 'text', admin: { description: 'First line of the headline' } },
  {
    name: 'accent',
    type: 'text',
    admin: {
      description: 'Second line of the headline, shown in italic serif and the accent colour',
    },
  },
  { name: 'intro', type: 'textarea' },
]

const link = (name: string, label: string): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'href', type: 'text', admin: { description: 'e.g. /contact or https://…' } },
      ],
    },
  ],
})

/** A collapsible group for small interface words (buttons, labels, placeholders). */
const wording = (fields: Field[], name = 'labels'): Field => ({
  type: 'collapsible',
  label: 'Button & label wording',
  admin: { initCollapsed: true },
  fields: [{ name, type: 'group', label: false, fields }],
})

const text = (name: string, defaultValue: string, label?: string): Field => ({
  name,
  type: 'text',
  defaultValue,
  ...(label ? { label } : {}),
})

export const iconField: Field = {
  name: 'icon',
  type: 'select',
  defaultValue: 'spark',
  options: [
    { label: '✳ Spark', value: 'spark' },
    { label: '◰ Window', value: 'window' },
    { label: '▤ Receipt', value: 'receipt' },
    { label: '⊞ Grid', value: 'grid' },
    { label: '◎ Bot', value: 'bot' },
    { label: '◈ Wallet', value: 'wallet' },
    { label: '⬡ Shield', value: 'shield' },
    { label: '◆ Diamond', value: 'diamond' },
    { label: '⌘ Command', value: 'command' },
    { label: '↗ Arrow', value: 'arrow' },
    { label: '✦ Star', value: 'star' },
  ],
}

/* -------------------------------------------------------------------------- */
/* Blocks                                                                     */
/* -------------------------------------------------------------------------- */

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    ...heading('dark'),
    link('primaryCta', 'Main button'),
    link('secondaryCta', 'Second button'),
    {
      name: 'card',
      type: 'group',
      label: 'Floating glass card',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'value', type: 'text' },
            { name: 'change', type: 'text' },
          ],
        },
        {
          name: 'bars',
          type: 'array',
          label: 'Mini chart bars (0–100)',
          maxRows: 12,
          fields: [{ name: 'value', type: 'number', min: 0, max: 100, required: true }],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'footLeft', type: 'text', label: 'Bottom-left note' },
        { name: 'footRight', type: 'text', label: 'Bottom-right note' },
      ],
    },
    {
      name: 'showStreaks',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show animated light streaks',
    },
  ],
}

export const PageHeaderBlock: Block = {
  slug: 'pageHeader',
  labels: { singular: 'Page header', plural: 'Page headers' },
  fields: [...heading('light')],
}

export const StoryBlock: Block = {
  slug: 'story',
  labels: { singular: 'Story text (words light up)', plural: 'Story texts' },
  fields: [
    themeField('light'),
    { name: 'eyebrow', type: 'text' },
    {
      name: 'text',
      type: 'textarea',
      required: true,
      admin: {
        description:
          'Words light up one by one as visitors scroll. Wrap words in *stars* for italic.',
      },
    },
  ],
}

export const StatsBlock: Block = {
  slug: 'stats',
  labels: { singular: 'Numbers carousel', plural: 'Numbers carousels' },
  fields: [
    ...heading('light'),
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 8,
      admin: {
        description: 'One big number shows at a time and counts up, then the next one slides in.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'prefix', type: 'text' },
            { name: 'value', type: 'number', required: true },
            { name: 'suffix', type: 'text' },
          ],
        },
        { name: 'label', type: 'text', required: true },
      ],
    },
    { name: 'note', type: 'text', admin: { description: 'Source or footnote under the numbers' } },
    {
      name: 'seconds',
      type: 'number',
      defaultValue: 4,
      min: 2,
      max: 15,
      label: 'Seconds per number',
    },
  ],
}

export const ServicesListBlock: Block = {
  slug: 'servicesList',
  labels: { singular: 'Services list', plural: 'Services lists' },
  fields: [
    ...heading('lavender'),
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Glass card grid', value: 'grid' },
        { label: 'Numbered rows', value: 'rows' },
      ],
    },
    { name: 'onlyFeatured', type: 'checkbox', label: 'Only show services marked "featured"' },
  ],
}

export const DashboardBlock: Block = {
  slug: 'dashboard',
  labels: { singular: 'Dashboard demo', plural: 'Dashboard demos' },
  fields: [
    ...heading('blue'),
    {
      type: 'collapsible',
      label: 'Dashboard content',
      fields: [
        { name: 'tabs', type: 'array', fields: [{ name: 'label', type: 'text', required: true }] },
        {
          type: 'row',
          fields: [
            text('filterLabel', 'Today ▾', 'Filter pill'),
            text('currency', 'K', 'Currency symbol'),
          ],
        },
        {
          type: 'row',
          fields: [
            text('totalLabel', "Today's sales", 'Total label'),
            { name: 'total', type: 'number', defaultValue: 48250, label: 'Total (rolls in)' },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'ringPercent',
              type: 'number',
              defaultValue: 98,
              min: 0,
              max: 100,
              label: 'Ring %',
            },
            text('ringLabel', 'receipts synced to ZRA', 'Ring label'),
          ],
        },
        {
          type: 'row',
          fields: [
            text('chartTitle', 'This week', 'Chart title'),
            text('chartChange', '+18%', 'Chart change'),
          ],
        },
        {
          name: 'chart',
          type: 'array',
          label: 'Chart bars',
          maxRows: 12,
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'value', type: 'number', min: 0, max: 100, required: true },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            text('listTitle', 'Latest receipts', 'List title'),
            text('listBadge', 'Live', 'List badge'),
          ],
        },
        {
          name: 'rows',
          type: 'array',
          label: 'List rows',
          maxRows: 6,
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'ref', type: 'text', required: true },
                { name: 'detail', type: 'text' },
                { name: 'amount', type: 'text' },
                { name: 'badge', type: 'text' },
              ],
            },
          ],
        },
      ],
    },
  ],
}

export const ProcessBlock: Block = {
  slug: 'process',
  labels: { singular: 'Process steps', plural: 'Process steps' },
  fields: [
    ...heading('dark'),
    {
      name: 'steps',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'kicker', type: 'text', admin: { description: 'e.g. "First, we listen."' } },
            iconField,
          ],
        },
        { name: 'description', type: 'textarea' },
        { name: 'points', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
      ],
    },
    wording([
      text('step', 'Step', 'Word before the step number'),
      text('previous', 'Previous step'),
      text('next', 'Next step'),
    ]),
  ],
}

export const FeaturesBlock: Block = {
  slug: 'features',
  labels: { singular: 'Feature cards', plural: 'Feature cards' },
  fields: [
    ...heading('light'),
    {
      name: 'items',
      type: 'array',
      maxRows: 8,
      fields: [
        { type: 'row', fields: [{ name: 'title', type: 'text', required: true }, iconField] },
        { name: 'text', type: 'textarea' },
      ],
    },
  ],
}

export const TemplatesStoreBlock: Block = {
  slug: 'templatesStore',
  labels: { singular: 'Templates store', plural: 'Templates stores' },
  fields: [
    ...heading('light'),
    wording([
      text('all', 'All', 'Filter: all'),
      text('count', 'templates', 'Word after the count'),
      text('preview', 'Preview', 'Preview button'),
      text('previewSoon', 'Preview soon', 'When there is no preview link'),
      text('buy', 'Buy now', 'Buy button'),
      text('buyHref', '/contact', 'Buy button goes to'),
    ]),
  ],
}

export const ProjectsGridBlock: Block = {
  slug: 'projectsGrid',
  labels: { singular: 'Projects grid', plural: 'Projects grids' },
  fields: [
    ...heading('light'),
    { name: 'limit', type: 'number', defaultValue: 6 },
    wording([text('concept', 'Concept', 'Badge on concept projects')]),
  ],
}

export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  labels: { singular: 'Testimonials carousel', plural: 'Testimonials carousels' },
  fields: [
    ...heading('light'),
    {
      name: 'seconds',
      type: 'number',
      defaultValue: 6,
      min: 3,
      max: 20,
      label: 'Seconds per testimonial',
      admin: {
        description:
          'One testimonial shows at a time, then the next slides in. Edit them under Testimonials.',
      },
    },
  ],
}

export const FaqBlock: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    ...heading('light'),
    { name: 'limit', type: 'number', defaultValue: 20 },
    wording([
      text('moreText', 'Still have questions?', 'Text under the headline'),
      text('moreLink', "Let's talk", 'Link text'),
      text('moreHref', '/contact', 'Link goes to'),
    ]),
  ],
}

export const ContactBlock: Block = {
  slug: 'contact',
  labels: { singular: 'Contact form', plural: 'Contact forms' },
  fields: [
    ...heading('dark'),
    {
      type: 'row',
      fields: [
        text('directKicker', 'Your next big idea', 'Small line beside the logo'),
        text('directText', 'Starts with a conversation.', 'Line beside the logo'),
      ],
    },
    {
      name: 'showDetails',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show email, phone and WhatsApp under the text',
    },
  ],
}

export const CtaBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [...heading('dark'), link('button', 'Button')],
}

export const PostsListBlock: Block = {
  slug: 'postsList',
  labels: { singular: 'Blog posts list', plural: 'Blog posts lists' },
  fields: [
    ...heading('light'),
    { name: 'limit', type: 'number', defaultValue: 12 },
    wording([
      text('readMore', 'Read article', 'Link text on each card'),
      text('empty', 'No posts yet.', 'When there are no posts'),
    ]),
  ],
}

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Free text', plural: 'Free texts' },
  fields: [themeField('light'), { name: 'content', type: 'richText' }],
}

export const pageBlocks: Block[] = [
  HeroBlock,
  PageHeaderBlock,
  StoryBlock,
  StatsBlock,
  ServicesListBlock,
  DashboardBlock,
  ProcessBlock,
  FeaturesBlock,
  TemplatesStoreBlock,
  ProjectsGridBlock,
  TestimonialsBlock,
  FaqBlock,
  ContactBlock,
  CtaBlock,
  PostsListBlock,
  RichTextBlock,
]
