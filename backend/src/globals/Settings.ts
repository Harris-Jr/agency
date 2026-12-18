import type { Field, GlobalConfig } from 'payload'
import { anyone, loggedIn } from '../access'
import { PRESETS, isHex } from '@agency/shared/palette'

const text = (name: string, defaultValue: string, label?: string): Field => ({
  name,
  type: 'text',
  defaultValue,
  ...(label ? { label } : {}),
})

const colour = (name: keyof typeof PRESETS.forest, label: string): Field => ({
  name,
  type: 'text',
  label,
  defaultValue: PRESETS.forest[name],
  validate: (v: unknown) => (!v || isHex(v) ? true : 'Use a hex colour like #BEDA46'),
})

const linkRow: Field = {
  type: 'row',
  fields: [
    { name: 'label', type: 'text', required: true },
    { name: 'href', type: 'text', required: true },
  ],
}

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Site settings',
  admin: {
    group: 'Admin',
    description: 'Brand, menu, contact details and the wording used across the site.',
  },
  access: { read: anyone, update: loggedIn },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            {
              name: 'siteName',
              type: 'text',
              required: true,
              defaultValue: 'Mosi Digital',
              admin: { description: 'The first word shows in bold, the rest in italic serif.' },
            },
            { name: 'tagline', type: 'textarea' },
            text('currency', 'K', 'Currency symbol used for prices'),
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Optional. The site name is shown when empty.' },
            },
            {
              name: 'shareImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Picture shown when the site is shared on WhatsApp or social media',
              },
            },
          ],
        },
        {
          label: 'Menu',
          fields: [
            { name: 'nav', type: 'array', label: 'Menu links', fields: [linkRow] },
            {
              type: 'row',
              fields: [
                text('ctaLabel', "Let's talk", 'Menu button'),
                text('ctaHref', '/contact', 'Menu button goes to'),
              ],
            },
            text('skipLabel', 'Skip to content', 'Keyboard "skip" link'),
            text('menuLabel', 'Menu', 'Mobile menu button (for screen readers)'),
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', type: 'email' },
            { name: 'phone', type: 'text' },
            {
              name: 'whatsapp',
              type: 'text',
              admin: { description: 'Number with country code, digits only, e.g. 260971234567' },
            },
            { name: 'address', type: 'text' },
            { name: 'socials', type: 'array', fields: [linkRow] },
          ],
        },
        {
          label: 'Colours',
          description:
            'Pick a palette for the whole site. Switch back any time; nothing else changes.',
          fields: [
            {
              name: 'palette',
              type: 'select',
              defaultValue: 'forest',
              required: true,
              options: [
                { label: 'Forest & lime (black-green with neon lime)', value: 'forest' },
                { label: 'Original (navy, lavender & violet)', value: 'original' },
                { label: 'Custom (set every colour below)', value: 'custom' },
              ],
            },
            {
              name: 'colors',
              type: 'group',
              label: 'Custom colours',
              admin: {
                condition: (data) => data?.palette === 'custom',
                description: 'Hex colours like #BEDA46. Starts from Forest & lime.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    colour('bgDark', 'Dark sections background'),
                    colour('bgLight', 'Light sections background'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colour('bgTintA', 'Tint A sections background'),
                    colour('bgTintB', 'Tint B sections background'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colour('bgFeature', 'Feature sections background'),
                    colour('cardDark', 'Cards on dark'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colour('cardLight', 'Cards on light'),
                    colour('textOnDark', 'Text on dark'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colour('textOnLight', 'Text on light'),
                    colour('mutedOnDark', 'Secondary text on dark'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colour('mutedOnLight', 'Secondary text on light'),
                    colour('lineOnDark', 'Borders on dark'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colour('lineOnLight', 'Borders on light'),
                    colour('accent', 'Accent (buttons, highlights)'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colour('accentInk', 'Text on accent buttons'),
                    colour('accentOnLight', 'Accent text on light (must stay readable)'),
                  ],
                },
                {
                  type: 'row',
                  fields: [colour('accentOnDark', 'Accent text on dark')],
                },
              ],
            },
          ],
        },
        {
          label: 'Contact form',
          description: 'Used by every contact form on the site.',
          fields: [
            {
              name: 'formProjectTypes',
              type: 'array',
              label: 'Project types',
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            {
              name: 'formBudgets',
              type: 'array',
              label: 'Budget options',
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            {
              name: 'form',
              type: 'group',
              label: 'Wording',
              fields: [
                {
                  type: 'row',
                  fields: [text('name', 'Your name *'), text('namePlaceholder', 'Full name')],
                },
                {
                  type: 'row',
                  fields: [
                    text('email', 'Email address *'),
                    text('emailPlaceholder', 'you@company.com'),
                  ],
                },
                {
                  type: 'row',
                  fields: [text('phone', 'Phone / WhatsApp'), text('phonePlaceholder', '+260 …')],
                },
                {
                  type: 'row',
                  fields: [text('company', 'Company'), text('companyPlaceholder', 'Business name')],
                },
                {
                  type: 'row',
                  fields: [
                    text('projectType', 'What do you need?'),
                    text('projectTypePlaceholder', 'Select project type'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    text('budget', 'Estimated budget'),
                    text('budgetPlaceholder', 'Select your budget'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    text('message', 'Tell us about your idea *'),
                    text('messagePlaceholder', 'Your goals, features you need, timeline…'),
                  ],
                },
                {
                  name: 'templateMessage',
                  type: 'text',
                  defaultValue: 'I\'m interested in the "{template}" template.',
                  admin: {
                    description:
                      'Pre-filled message after clicking Buy on a template. {template} becomes its name.',
                  },
                },
                text(
                  'templateType',
                  'Website template',
                  'Project type picked after clicking Buy on a template',
                ),
                {
                  type: 'row',
                  fields: [text('submit', 'Send project inquiry'), text('sending', 'Sending…')],
                },
                text(
                  'success',
                  "Thank you! We'll get back to you within one working day.",
                  'Thank-you message',
                ),
                text(
                  'errorMissing',
                  'Please add your name, email and a few words about your idea.',
                ),
                text('errorEmail', 'That email address does not look right.'),
                text(
                  'errorGeneric',
                  'Something went wrong. Please try again or reach us on WhatsApp.',
                ),
                {
                  type: 'row',
                  fields: [
                    text('emailLabel', 'Email'),
                    text('phoneLabel', 'Phone'),
                    text('whatsappLabel', 'WhatsApp'),
                    text('whatsappLink', 'Chat with us'),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Footer',
          fields: [
            {
              name: 'footerShowHeadline',
              type: 'checkbox',
              defaultValue: false,
              label: 'Show the big headline and button at the top of the footer',
              admin: {
                description:
                  'Leave off when pages already end with a call to action or contact form.',
              },
            },
            {
              type: 'row',
              fields: [
                text('footerTitle', "Let's build", 'Big line'),
                text('footerAccent', "what's next.", 'Italic line'),
              ],
            },
            {
              type: 'row',
              fields: [
                text('footerButtonLabel', 'Start a project', 'Button'),
                text('footerButtonHref', '/contact', 'Button goes to'),
              ],
            },
            {
              type: 'row',
              fields: [
                text('footerExploreTitle', 'Explore', 'Menu column title'),
                text('footerServicesTitle', 'What we do', 'Services column title'),
                text('footerConnectTitle', "Let's connect", 'Contact column title'),
              ],
            },
            {
              name: 'footerExtraLinks',
              type: 'array',
              label: 'Extra links under the menu',
              fields: [linkRow],
            },
            text('footerWhatsappLabel', 'WhatsApp', 'WhatsApp link text'),
            {
              name: 'copyright',
              type: 'text',
              defaultValue: '© {year} {site}. All rights reserved.',
              admin: { description: '{year} and {site} are filled in for you.' },
            },
          ],
        },
        {
          label: 'Blog',
          fields: [
            text('blogBackLabel', '← All articles', 'Back link on an article'),
            text('blogPath', '/blog', 'Address of the blog page'),
            text('blogRelatedTitle', 'Keep reading.', 'Heading above related articles'),
            text('blogUpdatedLabel', 'Updated', 'Label before the date an article was last updated'),
          ],
        },
        {
          label: 'Page not found',
          fields: [
            text('notFoundTitle', 'Page not', 'Big line'),
            text('notFoundAccent', 'found.', 'Italic line'),
            {
              name: 'notFoundText',
              type: 'textarea',
              defaultValue: 'The page you are looking for has moved or never existed.',
            },
            text('notFoundButton', 'Back home', 'Button'),
          ],
        },
        {
          label: 'Preview',
          fields: [
            text(
              'previewBarLabel',
              'Viewing draft · Exit preview',
              'Bar shown while previewing drafts',
            ),
          ],
        },
      ],
    },
  ],
}
