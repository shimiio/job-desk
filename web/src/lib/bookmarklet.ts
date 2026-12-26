/**
 * A bookmark that opens Job Desk with the current posting filled in.
 * Most job sites describe a posting as schema.org JobPosting data for search engines;
 * without it the page title is used and the company stays empty.
 */
export function bookmarklet(origin: string): string {
  const code = `void (() => {
    const find = (value) => {
      if (!value || typeof value !== 'object') return;
      if ([].concat(value['@type']).includes('JobPosting')) return value;
      for (const child of Object.values(value)) { const found = find(child); if (found) return found; }
    };
    let job;
    for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
      try { job = job || find(JSON.parse(script.textContent)); } catch {}
    }
    const company = job && job.hiringOrganization && (job.hiringOrganization.name || job.hiringOrganization);
    const params = new URLSearchParams({
      company: typeof company === 'string' ? company : '',
      position: String((job && job.title) || document.title).slice(0, 200),
      url: location.href,
    });
    window.open(${JSON.stringify(origin)} + '/?' + params);
  })()`
  return `javascript:${encodeURIComponent(code.replace(/\n\s*/g, ' '))}`
}
