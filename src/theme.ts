export const violet = '#1b2054'
export const accent = '#464081'
const bookmarkColors = [violet, '#285eaa', '#a34820', '#913464', '#6744a0', '#915b16'] as const
export const bookmarkColor = (section:number) => bookmarkColors[section] ?? violet
