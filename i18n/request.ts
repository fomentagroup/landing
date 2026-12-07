import { createRequestConfig } from '../lib/i18n/server';

// The landing opens in Spanish for everyone; English is one click away in the header.
export default createRequestConfig((locale) => import(`../messages/${locale}.json`));
