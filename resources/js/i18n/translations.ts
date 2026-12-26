const dict: Record<string, { en: string; ur: string }> = {
    'nav.dashboard': { en: 'Owner Dashboard', ur: 'مالک ڈیش بورڈ' },
    'nav.receiving': { en: 'Receiving (GRN)', ur: 'وصولی (جی آر این)' },
    'nav.qa_release': { en: 'QA Release Queue', ur: 'کوالٹی ریلیز' },
    'nav.bills': { en: 'Vendor Bills', ur: 'سپلائر بل' },
    'nav.inventory': { en: 'Stock & FEFO', ur: 'اسٹاک اور بیچ' },
    'nav.lots': { en: 'Lots & Traceability', ur: 'لاٹ اور ٹریسنگ' },
    'nav.orders': { en: 'Sales Orders', ur: 'سیلز آرڈرز' },
    'nav.dispatch': { en: 'Dispatch Board', ur: 'ڈسپیچ بورڈ' },
    'nav.invoices': { en: 'Sales Invoices', ur: 'سیلز انوائسز' },
    'nav.rider_stops': { en: 'Rider Stops & COD', ur: 'رائیڈر اسٹاپس' },
    'nav.custody': { en: 'Rider Custody & Till', ur: 'رائیڈر کیش اور ٹل' },
    'nav.returns': { en: 'Sales Returns', ur: 'سیلز ریٹرن' },
    'nav.recalls': { en: 'Lot Recalls', ur: 'لاٹ ریکال' },
    'nav.expenses': { en: 'Expenses', ur: 'اخراجات' },
    'nav.ledger': { en: 'General Ledger', ur: 'جنرل لیجر' },
    'nav.products': { en: 'Medicine Catalog', ur: 'ادویات کی فہرست' },
    'nav.customers': { en: 'Wholesale & Clients', ur: 'تھوک خریدار اور گاہک' },
    'nav.suppliers': { en: 'Suppliers', ur: 'سپلائرز' },
    'nav.settings': { en: 'Company Settings', ur: 'کمپنی کی ترتیبات' },
    'nav.audit': { en: 'Audit Trail', ur: 'آڈٹ ریکارڈ' },
    'common.sign_out': { en: 'Sign out', ur: 'لاگ آؤٹ' },
    'common.branch': { en: 'Branch', ur: 'برانچ' },
    'common.company': { en: 'Company', ur: 'کمپنی' },
};

export function t(key: string, locale: 'en' | 'ur' = 'en'): string {
    return dict[key]?.[locale] ?? dict[key]?.en ?? key;
}

