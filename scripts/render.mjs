import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export async function renderSite(directory, { requireIcp = false } = {}) {
  const config = JSON.parse(await readFile(path.join(directory, 'data/site.json'), 'utf8'));
  const growth = JSON.parse(await readFile(path.join(directory, 'data/growth.json'), 'utf8'));
  const icp = config.icp_number.trim();
  if (requireIcp && !icp) throw new Error("Fill the approved ICP number in site/data/site.json before releasing to the Shanghai ECS.");
  if (icp && !/^[\u4e00-\u9fff]ICP备\d{6,12}号(?:-\d+)?$/.test(icp)) throw new Error('Check the ICP number in site/data/site.json');
  const e = escapeHtml;
  const milestones = JSON.parse(await readFile(path.join(directory, 'data/milestones.json'), 'utf8'));
  const deliveryDate = item => '<time datetime="' + e(item.date) + '">' + e(item.date) + '</time>';
  const updateHtml = milestones.map(item => '<article class="update-item">' + deliveryDate(item) +
    '<div><h3><a href="' + e(item.href) + '">' + e(item.title) + '</a></h3><p>' +
    e(item.summary) + '</p></div></article>').join('');
  const latest = milestones[0];
  const latestDelivery = latest ? deliveryDate(latest) + ' <a href="' + e(latest.href) + '">' +
    e(latest.title) + '</a>' : '';
  const done = growth.done.map(item => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date)) throw new Error('Invalid growth date');
    if (item.href && !/^(?:#works|projects\/[a-z0-9-]+\.html)$/.test(item.href)) throw new Error('Invalid growth link');
    return '<li class="timeline-item"><time datetime="' + e(item.date) + '">' + e(item.date) +
      '</time><div class="timeline-body"><strong>' + e(item.title) + '</strong><p>' + e(item.description) +
      '</p>' + (item.href ? '<a class="timeline-link" href="' + e(item.href) + '">看看相关作品 →</a>' : '') + '</div></li>';
  }).join('');
  const doing = growth.doing.map(item => '<div class="current-goal"><strong>' + e(item.title) +
    '</strong><p>' + e(item.description) + '</p></div>').join('') || '<p class="empty">下一件想做的事，还在酝酿。</p>';
  const indexPath = path.join(directory, 'index.html');
  let html = await readFile(indexPath, 'utf8');
  const updatesStart = html.indexOf('      <div class="updates">');
  const updatesEnd = html.indexOf('    </section>', updatesStart);
  const growthStart = html.indexOf('<div class="growth-grid">');
  const growthEnd = html.indexOf('    </section>', growthStart);
  if ([updatesStart, updatesEnd, growthStart, growthEnd].some(i => i < 0)) throw new Error('Expected homepage sections missing');
  html = html.slice(0, growthStart) + '<div class="growth-grid"><div class="panel"><h3>我正在做</h3>' + doing +
    '</div><div class="panel"><h3>已完成</h3><ol class="timeline">' + done + '</ol></div></div>\n' + html.slice(growthEnd);
  html = html.slice(0, updatesStart) + '<div class="updates">' + updateHtml + '</div>\n' + html.slice(updatesEnd);
  html = html.replace('data-latest-delivery></p>', 'data-latest-delivery>' + latestDelivery + '</p>');
  await writeFile(indexPath, html);
  const files = ['index.html', '404.html', 'agent.html', ...(await readdir(path.join(directory, 'projects'))).filter(f => f.endsWith('.html')).map(f => 'projects/' + f)];
  for (const file of files) {
    const filename = path.join(directory, file);
    let page = await readFile(filename, 'utf8');
    const footer = icp ? '<p class="icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">' +
      e(icp) + '</a></p>' : '<p class="icp" hidden data-icp-placeholder></p>';
    page = page.replace(/<p class="icp"[^>]*>[\s\S]*?<\/p>/, footer);
    await writeFile(filename, page);
  }
}
