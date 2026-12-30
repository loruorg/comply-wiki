/**
 * Counts page views with Micaforge, without cookies. The count goes to this
 * site's own Worker (src/worker/visits.ts), so the Content Security Policy
 * still names no other host.
 *
 * The index, comparison and crosswalk keep the reader's choices in the address
 * (#scope=, #f=), so the count has the path only. A copy of the site on another
 * host counts nothing.
 */
import { init } from '@micaforge/sdk';

const MICAFORGE_SITE_ID = 63;

const optedOut = 'globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true;

if (location.hostname === 'comply.wiki' && !optedOut) {
  init({
    site: MICAFORGE_SITE_ID,
    stripQuery: true,
    spa: false,
    outbound: false,
    downloads: false,
    vitals: false,
    respectDnt: true,
  });
}
