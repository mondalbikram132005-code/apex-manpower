/**
 * Previews for sample documents, drawn on demand from the person's record.
 *
 * The sample database stores only document metadata (storagePath starts with
 * "sample/"), which keeps it small and fast. Real uploads keep their actual
 * file in `dataUrl` and are returned as-is.
 */
import type { EmployeeApplication, UploadedDocument } from '../types';
import { makeDocumentSvg } from './images';

const cache = new Map<string, string>();

export function documentPreview(e: EmployeeApplication, d: UploadedDocument): string | undefined {
  if (d.dataUrl) return d.dataUrl;
  if (!d.storagePath?.startsWith('sample/')) return undefined;
  const hit = cache.get(d.id);
  if (hit) return hit;

  const i = e.india;
  const parts = e.fullName.trim().split(/\s+/);
  const surname = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  const given = parts.length > 1 ? parts.slice(0, -1).join(' ') : '';
  const kind = d.id.split('-').pop();
  let url: string;

  switch (kind) {
    case 'PASSPORT': {
      const no = i?.passport ? e.idOrPassportNumber : '';
      const mrzName = `P<IND${surname.toUpperCase().replace(/[^A-Z]/g, '')}<<${given.toUpperCase().replace(/[^A-Z]+/g, '<')}`;
      const mrzNo = `${no}<6IND${e.dob.replace(/-/g, '').slice(2)}${e.gender[0]}`;
      url = makeDocumentSvg({
        kind: 'passport',
        title: 'Republic of India · Passport',
        rows: [
          ['Surname', surname.toUpperCase()],
          ['Given name(s)', given.toUpperCase()],
          ['Passport no.', no],
          ['Date of expiry', i?.passport?.expiryDate ?? ''],
          ['Place of issue', (i?.passport?.placeOfIssue ?? '').toUpperCase()],
        ],
        footer: [mrzName.padEnd(44, '<').slice(0, 44), mrzNo.padEnd(44, '<').slice(0, 44)],
      });
      break;
    }
    case 'PHOTO':
      url = makeDocumentSvg({ kind: 'photo', title: '', rows: [] });
      break;
    case 'PAN':
      url = makeDocumentSvg({
        kind: 'pan',
        title: 'Income Tax Department · PAN',
        rows: [['Name', e.fullName.toUpperCase()], ["Father's / spouse's name", (i?.fatherOrSpouseName ?? '').toUpperCase()], ['Date of birth', e.dob], ['Permanent account number', i?.pan ?? '']],
      });
      break;
    case 'BANK':
      url = makeDocumentSvg({
        kind: 'bank',
        title: i?.bank?.bankName ?? 'Bank',
        rows: [['Account holder', i?.bank?.accountHolder ?? e.fullName], ['Account no.', i?.bank?.accountMasked ?? ''], ['IFSC', i?.bank?.ifsc ?? ''], ['Branch', i?.presentAddressParts?.city ?? '']],
      });
      break;
    case 'MEDICAL':
      url = makeDocumentSvg({
        kind: 'medical',
        title: 'Medical fitness report',
        rows: [['Candidate', e.fullName], ['Passport no.', e.idOrPassportNumber], ['Result', 'FIT'], ['Valid for', '90 days from examination']],
      });
      break;
    case 'ADDRESS':
      url = makeDocumentSvg({
        kind: 'certificate',
        title: 'Address proof',
        rows: [['Name', e.fullName], ['Address', i?.presentAddressParts?.line1 ?? ''], ['City', `${i?.presentAddressParts?.city ?? ''}, ${i?.presentAddressParts?.state ?? ''}`], ['PIN', i?.presentAddressParts?.pinCode ?? '']],
      });
      break;
    case 'RELIEVING': {
      const p = i?.joining?.previousEmployer;
      url = makeDocumentSvg({
        kind: 'certificate',
        title: 'Relieving letter',
        rows: [['Employee', e.fullName], ['Company', p?.name ?? ''], ['Designation', p?.lastDesignation ?? ''], ['Relieved on', p?.relievingDate ?? '']],
      });
      break;
    }
    default: // EDUCATION and anything else
      url = makeDocumentSvg({
        kind: 'certificate',
        title: 'Certificate',
        rows: [['Awarded to', e.fullName], ['Qualification', i?.qualification ?? ''], ['Issued in', i?.presentAddressParts?.state ?? ''], ['Document', d.type]],
      });
  }
  cache.set(d.id, url);
  return url;
}
