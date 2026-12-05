import branches from './branches.json';

const craftedKinds = {
  armor: 'части брони',
  blades: 'клинки',
  bows: 'луки',
  crossbows: 'арбалеты',
  shields: 'щиты',
  staffs: 'посохи',
};

const counters = {
  arcane_cores_created: 'Создать магические ядра',
  arcane_dust_collected: 'Собрать магическую пыль',
  blade_cores_created: 'Создать ядра клинков',
  cloth_created: 'Создать тканевые компоненты',
  dark_alloys_created: 'Создать тёмные сплавы',
  enchanted_threads_created: 'Создать зачарованные нити',
  fiber_collected: 'Собрать волокна',
  ingots_refined: 'Переплавить слитки',
  metal_scraps_collected: 'Собрать металлические обломки',
  planks_created: 'Изготовить доски',
  rune_fragments_collected: 'Собрать осколки рун',
  staff_focuses_created: 'Создать фокусы посохов',
  staff_handles_created: 'Создать древки посохов',
  wood_collected: 'Собрать древесину',
};

export function requirementLabel(key, count) {
  const crafted = /^([a-z]+)_t([1-5])_crafted$/.exec(key);
  if (crafted && craftedKinds[crafted[1]]) {
    return `Изготовить: ${craftedKinds[crafted[1]]} T${crafted[2]} — ${count} шт.`;
  }
  const branch = branches[key.replace(/_tier$/, '')];
  if (key.endsWith('_tier') && branch) return `${branch.name} T${count}`;
  if (key.endsWith('_xp')) return `${count} XP`;
  return `${counters[key] ?? key} — ${count}`;
}
