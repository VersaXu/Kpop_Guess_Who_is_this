import type { ThemeId, ThemeMeta } from '../types'

export const themes: ThemeMeta[] = [
  {
    id: 'kpop-groups',
    name: 'K-pop 团体',
    description: '从 K-pop 团体中随机选一个作为谜底。',
  },
  {
    id: 'kpop-solo-artists',
    name: 'K-pop Solo 歌手',
    description: '从 Solo 歌手中随机选一个作为谜底。',
  },
  {
    id: 'kpop-songs',
    name: 'K-pop 歌曲',
    description: '从歌曲作品中随机选一个作为谜底。',
  },
  {
    id: 'kpop-mvs',
    name: 'K-pop MV',
    description: '从 MV 作品中随机选一个作为谜底。',
  },
  {
    id: 'kpop-events',
    name: 'K-pop 事件/节目',
    description: '从事件或节目中随机选一个作为谜底。',
  },
]

export function themeNameById(id: ThemeId): string {
  const t = themes.find((x) => x.id === id)
  return t?.name ?? id
}
