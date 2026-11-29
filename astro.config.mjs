import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: process.env.WIKI_SITE || 'https://alexe44492-rgb.github.io',
  base: process.env.WIKI_BASE || '/limuko-wiki',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Lumiko RPG',
      description: 'Путеводитель по миру Lumiko RPG',
      defaultLocale: 'root',
      locales: { root: { label: 'Русский', lang: 'ru' } },
      favicon: '/art/lumiko-logo.png',
      customCss: ['./src/styles/theme.css'],
      components: {
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      sidebar: [
        { label: 'Начало пути', items: [
          { label: 'Главная', slug: 'index' },
          { label: 'Первые шаги', slug: 'start' },
          { label: 'Спавн и NPC', slug: 'spawn' },
        ] },
        { label: 'Снаряжение и ремесло', items: [
          { label: 'Снаряжение и тиры', slug: 'gear' },
          { label: 'Роли и билды', slug: 'builds' },
          { label: 'Мастерство', slug: 'mastery' },
          { label: 'Древо изучений', slug: 'research' },
          { label: 'Крафт', slug: 'craft' },
          { label: 'Экономика', slug: 'economy' },
        ] },
        { label: 'Мир и приключения', items: [
          { label: 'Пати', slug: 'party' },
          { label: 'Кланы и острова', slug: 'clans' },
          { label: 'Чёрные земли', slug: 'blacklands' },
          { label: 'Подземелья', slug: 'dungeons' },
        ] },
        { label: 'Справочник', items: [
          { label: 'Команды', slug: 'commands' },
          { label: 'Частые вопросы', slug: 'faq' },
          { label: 'Глоссарий', slug: 'glossary' },
        ] },
      ],
    }),
  ],
});
