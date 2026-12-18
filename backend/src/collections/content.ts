import type { CollectionConfig, Field } from 'payload'
import { anyone, loggedIn, loggedInOrWebsite } from '../access'
import { iconField } from '../blocks'

const contentAccess = { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn }

const orderField: Field = {
  name: 'order',
  type: 'number',
  defaultValue: 10,
  admin: { position: 'sidebar', description: 'Lower numbers show first' },
}

const coverStyle: Field = {
  name: 'style',
  type: 'select',
  defaultValue: 'lilac',
  admin: { position: 'sidebar', description: 'Colour of the card cover' },
  options: [
    { label: 'Lilac', value: 'lilac' },
    { label: 'Sky', value: 'sky' },
    { label: 'Sage', value: 'sage' },
    { label: 'Peach', value: 'peach' },
    { label: 'Midnight', value: 'midnight' },
    { label: 'Sand', value: 'sand' },
  ],
}

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'eyebrow', 'featured', 'order'],
    group: 'Content',
  },
  defaultSort: 'order',
  access: contentAccess,
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'eyebrow',
      type: 'text',
      admin: { description: 'Small label, e.g. "Retail & hospitality"' },
    },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'tags', type: 'array', fields: [{ name: 'label', type: 'text', required: true }] },
    { ...iconField, admin: { position: 'sidebar' } } as Field,
    { name: 'featured', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    orderField,
  ],
}

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'category', 'year'],
    group: 'Content',
    description:
      'Your Work page. Replace the concept projects with real client work as it comes in.',
  },
  defaultSort: 'order',
  access: contentAccess,
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'client', type: 'text' },
        { name: 'category', type: 'text' },
        { name: 'year', type: 'text' },
      ],
    },
    { name: 'summary', type: 'textarea' },
    { name: 'highlights', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'link', type: 'text' },
    {
      name: 'isConcept',
      type: 'checkbox',
      label: 'Concept / demo (shows a "Concept" badge)',
      admin: { position: 'sidebar' },
    },
    coverStyle,
    orderField,
  ],
}

export const Templates: CollectionConfig = {
  slug: 'templates',
  labels: { singular: 'Website template', plural: 'Website templates' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'price', 'order'],
    group: 'Store',
  },
  defaultSort: 'order',
  access: contentAccess,
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'category', type: 'text', required: true },
        {
          name: 'price',
          type: 'number',
          required: true,
          admin: { description: 'In Kwacha (ZMW)' },
        },
        { name: 'badge', type: 'text', admin: { description: 'e.g. New, Popular' } },
      ],
    },
    { name: 'description', type: 'textarea' },
    {
      name: 'coverTitle',
      type: 'text',
      admin: { description: 'Big words on the card cover. Use | for a line break.' },
    },
    {
      name: 'previewUrl',
      type: 'text',
      admin: { description: 'Leave empty to show "Preview soon"' },
    },
    coverStyle,
    orderField,
  ],
}

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { useAsTitle: 'question', defaultColumns: ['question', 'order'], group: 'Content' },
  defaultSort: 'order',
  access: contentAccess,
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true },
    orderField,
  ],
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    description:
      'Real words from real clients only. Delete the three samples once you have your own. The carousel hides itself while this is empty.',
  },
  defaultSort: 'order',
  access: contentAccess,
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text' },
        { name: 'company', type: 'text' },
      ],
    },
    orderField,
  ],
}

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Project inquiry', plural: 'Project inquiries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'projectType', 'budget', 'status', 'createdAt'],
    group: 'Leads',
    description: 'Messages sent from the contact form.',
  },
  defaultSort: '-createdAt',
  access: { read: loggedIn, create: loggedInOrWebsite, update: loggedIn, delete: loggedIn },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      admin: { position: 'sidebar' },
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Won', value: 'won' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 120 },
        { name: 'email', type: 'email', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', maxLength: 40 },
        { name: 'company', type: 'text', maxLength: 120 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'projectType', type: 'text', maxLength: 80 },
        { name: 'budget', type: 'text', maxLength: 80 },
      ],
    },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000 },
  ],
}
