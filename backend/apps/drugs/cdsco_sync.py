import re
from urllib.parse import urljoin
import requests
from .cdsco_parser import parse_cdsco_pdf

CDSCO_ALERT_PAGES = [
    'https://cdsco.gov.in/opencms/opencms/en/Notifications/Alerts/',
    'https://cdsco.gov.in/opencms/opencms/en/Alerts/',
]


def discover_cdsco_pdf_urls(timeout: int = 15) -> tuple[list[str], list[str]]:
    """Scan official CDSCO Alert pages and return unique PDF URLs and any fetch errors."""
    found = []
    seen = set()
    errors = []

    for page_url in CDSCO_ALERT_PAGES:
        try:
            resp = requests.get(
                page_url,
                timeout=timeout,
                headers={'User-Agent': 'MEDWATCH-Kerala-DrugControl/1.0'},
            )
            resp.raise_for_status()
            raw_links = re.findall(r'href=["\']([^"\']+\.pdf[^"\']*)["\']', resp.text, re.I)
            for link in raw_links:
                full_url = urljoin(page_url, link.strip())
                lower_u = full_url.lower()
                # Skip directory / guidance / non-NSQ PDFs (e.g. SLA-List-6.pdf)
                if not any(k in lower_u for k in ('nsq', 'alert', 'drug', 'spurious')):
                    continue
                if 'sla-list' in lower_u or 'guidance' in lower_u:
                    continue
                if full_url not in seen:
                    seen.add(full_url)
                    found.append(full_url)
        except Exception as exc:
            errors.append(f'{page_url}: {exc}')

    # Prioritize NSQ / Drug Alert PDFs first
    found.sort(
        key=lambda u: 0 if any(k in u.lower() for k in ('nsq', 'alert', 'drug', 'spurious')) else 1
    )
    return found, errors


def sync_latest_cdsco_nsq(limit: int = 3) -> dict:
    """
    Discover latest CDSCO NSQ/Alert PDFs from cdsco.gov.in, download them,
    and parse entries into staging (is_active=False) for Approver review.
    """
    pdf_urls, errors = discover_cdsco_pdf_urls()
    total_imported = 0
    total_skipped = 0
    all_records = []
    processed_urls = []

    for pdf_url in pdf_urls[:limit]:
        try:
            resp = requests.get(
                pdf_url,
                timeout=30,
                headers={'User-Agent': 'MEDWATCH-Kerala-DrugControl/1.0'},
            )
            resp.raise_for_status()
            res = parse_cdsco_pdf(resp.content, source_label='CDSCO')
            processed_urls.append(pdf_url)
            total_imported += res.get('imported_count', 0)
            total_skipped += res.get('skipped_count', 0)
            all_records.extend(res.get('records', []))
        except Exception as exc:
            errors.append(f'{pdf_url}: {exc}')

    return {
        'checked_pages': CDSCO_ALERT_PAGES,
        'pdfs_found': pdf_urls[:limit],
        'processed_urls': processed_urls,
        'imported_count': total_imported,
        'skipped_count': total_skipped,
        'records': all_records,
        'errors': errors,
    }
