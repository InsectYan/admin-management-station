export function groupVisualStyles(styles = []) {
  const groups = [];
  const index = new Map();
  for (const item of styles) {
    const group = item.group || '其他';
    if (!index.has(group)) {
      const row = { label: group, options: [] };
      index.set(group, row);
      groups.push(row);
    }
    index.get(group).options.push(item);
  }
  return groups;
}

export function styleDisplayLabel(styles, value) {
  return styles.find(item => item.value === value)?.label || value || '—';
}

export function composedProjectStyle(styles, classes, visualStyle, layers) {
  const art = (styles || []).find(item => item.value === visualStyle);
  const extras = [];
  (classes || []).forEach(group => {
    const code = layers?.[group.key];
    const hit = (group.options || []).find(item => item.value === code);
    if (!hit) return;
    extras.push({
      name: `${group.name}·${hit.name || hit.label}`,
      prompt: hit.prompt,
    });
  });
  const label = [ art?.label, ...extras.map(item => item.name) ].filter(Boolean).join(' + ');
  const prompt = [ art?.prompt, ...extras.map(item => item.prompt) ].filter(Boolean).join('\n');
  if (!label && !prompt) return null;
  return { label, prompt };
}

export function composedStyleLabel(styles, classes, visualStyle, layers) {
  const parts = [];
  if (visualStyle) parts.push(styleDisplayLabel(styles, visualStyle));
  (classes || []).forEach(group => {
    const code = layers?.[group.key];
    const hit = (group.options || []).find(item => item.value === code);
    if (hit) parts.push(`${group.name}·${hit.name || hit.label}`);
  });
  return parts.filter(Boolean).join(' + ');
}
