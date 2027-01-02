// /llms.txt (https://llmstxt.org): a plain-language summary and page index for AI assistants.
// Generated so links, phones and page descriptions follow the content. Facts written here must
// agree with docs/businessinfo.md; only confirmed ones belong.
import type { APIRoute } from 'astro';
import { getPage, getPaths, getSite } from '../lib/content';
import { DESCRIPTION, pageName } from '../lib/seo';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://theapplianceconnection.ca')).origin;
  const [paths, { phones }] = await Promise.all([getPaths(), getSite()]);

  const link = async (path: string) => {
    const page = (await getPage(path))!;
    const url = `${origin}${path === '/' ? '/' : `${path}/`}`;
    const name = path === '/' ? 'Home' : pageName(page.title);
    return `- [${name}](${url})${page.description ? `: ${page.description}` : ''}`;
  };
  const section = async (heading: string, list: string[]) =>
    list.length ? `## ${heading}\n\n${(await Promise.all(list.map(link))).join('\n')}\n` : '';

  const isService = (p: string) => p === '/services' || p.startsWith('/services/');
  const isArea = (p: string) => /^\/(durham|peterborough|kawartha-lakes|northumberland)(\/|$)/.test(p);
  const optional = (p: string) => p === '/privacy';

  const body = [
    `# The Appliance Connection\n\n> ${DESCRIPTION}\n`,
    [
      '- Home appliance installation for homeowners: all makes and models, gas and electric, freestanding and built-in',
      '- Gas piping, plumbing fixtures, heaters, and kitchen and laundry room renovations',
      '- Installation only: no appliance repairs',
      '- Licensed plumbers and G2 gas technicians, insured',
      '- 1 year warranty on parts and labour',
      '- Installs appliances bought from any retailer, and removes the old appliance at no extra cost',
      '- Free quotes, with a reply within 24 hours',
      `- Phone, ${phones.durham.name}: ${phones.durham.phone}`,
      `- Phone, ${phones.peterborough.name}: ${phones.peterborough.phone}`,
    ].join('\n') + '\n',
    await section('Services', paths.filter(isService)),
    await section('Service areas', paths.filter(isArea)),
    await section('Company', ['/', ...paths.filter((p) => !isService(p) && !isArea(p) && !optional(p))]),
    await section('Optional', paths.filter(optional)),
  ]
    .filter(Boolean)
    .join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
