import * as migration_20261216_093318_initial from './20261216_093318_initial';
import * as migration_20261216_102420_testimonials_carousel from './20261216_102420_testimonials_carousel';
import * as migration_20261216_104848_palette_and_contact_form from './20261216_104848_palette_and_contact_form';
import * as migration_20261217_090747_seo_blog_labels from './20261217_090747_seo_blog_labels';

export const migrations = [
  {
    up: migration_20261216_093318_initial.up,
    down: migration_20261216_093318_initial.down,
    name: '20261216_093318_initial',
  },
  {
    up: migration_20261216_102420_testimonials_carousel.up,
    down: migration_20261216_102420_testimonials_carousel.down,
    name: '20261216_102420_testimonials_carousel',
  },
  {
    up: migration_20261216_104848_palette_and_contact_form.up,
    down: migration_20261216_104848_palette_and_contact_form.down,
    name: '20261216_104848_palette_and_contact_form',
  },
  {
    up: migration_20261217_090747_seo_blog_labels.up,
    down: migration_20261217_090747_seo_blog_labels.down,
    name: '20261217_090747_seo_blog_labels'
  },
];
