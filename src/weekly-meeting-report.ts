// src/weekly-meeting-report.ts
import { Scraper, type CellMapper } from './classes/Scraper';
import { ReportJob, ReportGroup } from './classes/ReportJob';

const App = ((window as any).App = (window as any).App || {});

const CONFIG = {
  HEADER_COLOR: '#bfbfbf',
  HIGHLIGHT_COLOR: '#ffaaaa',
  FONT_SIZE_DATA: '7pt',
  FONT_SIZE_HEADER: '8pt',
};

const Utils = {
  formatCurrency: (val: number): string =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0),

  formatTodaysDate: (): string => {
    const date = new Date();
    const day = date.getDate();
    const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
    return `${month}-${day}`;
  },

  escapeHtml: (str: string): string => {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
  },
};

const parseCurrency = (cell: HTMLTableCellElement): number => {
  const num = parseFloat(cell.textContent?.replace(/[^0-9.-]+/g, '') || '');
  return isNaN(num) ? 0 : num;
};

const parseDate = (cell: HTMLTableCellElement): Date | null => {
  const raw = cell.textContent?.replace(/\u00a0/g, ' ').trim() || '';
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
};

const textVal = (cell: HTMLTableCellElement): string =>
  cell.textContent?.replace(/\u00a0/g, ' ').trim() || '';

const REPORT_ROW_MAPPER: Record<string, CellMapper> = {
  'Job Number': (cell) => ({ jobNumber: textVal(cell) }),
  'Customer': (cell) => ({ customer: textVal(cell) }),
  'Job Status': (cell) => ({ jobStatus: textVal(cell) }),
  'Insurance Carrier': (cell) => ({ insuranceCarrier: textVal(cell) }),
  'Referred By': (cell) => ({ referredBy: textVal(cell) }),
  'Tags': (cell) => ({ tags: textVal(cell) }),
  'Estimator': (cell) => ({ estimator: textVal(cell) }),
  'Supervisor': (cell) => ({ supervisor: textVal(cell) }),
  'Invoiced Subtotal': (cell) => ({ invoicedSubtotal: parseCurrency(cell) }),
  'Balance Owing': (cell) => ({ balanceOwing: parseCurrency(cell) }),
  'Date Estimate Approved': (cell) => ({ dateEstimateApproved: parseDate(cell) }),
  'Date of COS': (cell) => ({ dateOfCos: parseDate(cell) }),
};

class HtmlRenderer {
  static readonly COLUMNS = [
    { name: 'Job Number', width: '0.9in', prop: 'jobNumber', currency: false },
    { name: 'Customer', width: '2.0in', prop: 'customer', currency: false },
    { name: 'Status', width: '1.4in', prop: 'jobStatus', currency: false },
    { name: 'Carrier', width: '1.0in', prop: 'insuranceCarrier', currency: false },
    { name: 'Referred', width: '1.04in', prop: 'referredBy', currency: false },
    { name: 'Invoiced', width: '0.7in', prop: 'invoicedSubtotal', currency: true },
    { name: 'Balance', width: '0.7in', prop: 'balanceOwing', currency: true },
  ];

  static renderDocument(groups: ReportGroup[]): string {
    const title = `Weekly meeting for ${Utils.formatTodaysDate()}`;
    const sections = groups.map((g) => this.renderSection(g)).join('\n');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${Utils.escapeHtml(title)}</title>
  <style>
    @page { size: letter landscape; margin: 0.5in; }
    body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 20px; color: #000; }
    .toolbar {
      position: sticky; top: 0; background: #1a73e8; color: #fff;
      padding: 10px 16px; margin: -20px -20px 20px -20px;
      display: flex; justify-content: space-between; align-items: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.15);
    }
    .toolbar button {
      background: #fff; color: #1a73e8; border: none; padding: 6px 14px;
      font-weight: bold; border-radius: 4px; cursor: pointer;
    }
    @media print {
      body { padding: 0; }
      .toolbar { display: none; }
    }
    .reporter-section { margin-bottom: 18px; }
    h1 { font-size: 14pt; margin: 12px 0 2px 0; break-after: avoid; page-break-after: avoid; }
    .summary { font-style: italic; font-size: 9pt; margin: 0 0 6px 0; break-after: avoid; page-break-after: avoid; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th, td { border: 1px solid #000; padding: 2.2pt; overflow-wrap: break-word; word-wrap: break-word; }
    th { background-color: ${CONFIG.HEADER_COLOR}; font-size: ${CONFIG.FONT_SIZE_HEADER}; font-weight: bold; text-align: center; }
    td { font-size: ${CONFIG.FONT_SIZE_DATA}; vertical-align: top; }
    td.currency { text-align: right; white-space: nowrap; }
    tr.paid-in-full td { background-color: ${CONFIG.HIGHLIGHT_COLOR}; }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${Utils.escapeHtml(title)}</strong> (${groups.length} sections)</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  ${sections}
</body>
</html>`;
  }

  static renderSection(group: ReportGroup): string {
    const headers = this.COLUMNS.map(
      (c) => `<th style="width: ${c.width};">${Utils.escapeHtml(c.name)}</th>`
    ).join('');

    const rows = group.jobs
      .map((job) => {
        const cls = job.isPaidInFull ? ` class="paid-in-full"` : '';
        const cells = this.COLUMNS.map((c) => {
          if (c.currency) {
            return `<td class="currency">${Utils.formatCurrency(job[c.prop])}</td>`;
          }
          return `<td>${Utils.escapeHtml(String(job[c.prop] ?? ''))}</td>`;
        }).join('');
        return `<tr${cls}>${cells}</tr>`;
      })
      .join('\n');

    return `
      <section class="reporter-section">
        <h1>${Utils.escapeHtml(group.reporter)}</h1>
        <p class="summary">Total Invoiced: ${Utils.formatCurrency(group.invoiced)} | Total Owing: ${Utils.formatCurrency(group.owing)}</p>
        <table>
          <thead><tr>${headers}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </section>
    `;
  }
}

async function init() {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Pop-up blocked! Please allow pop-ups for this site to view the printout.');
    return;
  }

  printWindow.document.write('<p style="font-family: sans-serif; padding: 20px;">Scraping RadGrid pages...</p>');

  try {
    const scraper = new Scraper({ rowMapper: REPORT_ROW_MAPPER });
    App.weeklyReportScraper = scraper;

    const scrapedData = await scraper.scrape();
    if (!scrapedData?.length) {
      printWindow.close();
      alert('No rows found on this page.');
      return;
    }

    ReportJob.init();
    ReportGroup.init();

    scrapedData.forEach((row) => new ReportJob(row));
    ReportGroup.createAll();

    const sortedGroups = ReportGroup.list.sort((a, b) =>
      a.sortSection === b.sortSection
        ? a.reporter.localeCompare(b.reporter)
        : a.sortSection - b.sortSection
    );

    const html = HtmlRenderer.renderDocument(sortedGroups);
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  } catch (err: any) {
    printWindow.close();
    alert('Report Error: ' + (err?.message || err));
    console.error(err);
  }
}

init();