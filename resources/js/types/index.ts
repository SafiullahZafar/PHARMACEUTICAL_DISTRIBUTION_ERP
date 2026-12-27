export interface CompanySummary {
    id: number;
    public_id?: string;
    name: string;
    code: string;
    base_currency?: string;
    timezone?: string;
    locale?: string;
    setup_completed?: boolean;
    branding?: { display_name?: string };
}

export interface BranchSummary {
    id: number;
    name: string;
    code: string;
    is_head_office?: boolean;
}

export interface PlatformMessageItem {
    id: number;
    subject: string;
    body: string;
    severity: 'info' | 'warning' | 'urgent';
    created_at: string;
}

export interface SharedProps {
    [key: string]: unknown;
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string | null;
            is_super_admin?: boolean;
            permissions: string[];
        } | null;
    };
    context: {
        company: CompanySummary | null;
        tenant?: {
            id: number;
            name: string;
            plan: string;
            is_demo: boolean;
            demo_code: string | null;
            enabled_modules: string[];
        } | null;
        branch: BranchSummary | null;
        warehouse: { id: number; name: string; code: string } | null;
        available_companies: Array<{ id: number; name: string; code: string; role: string }>;
        available_branches: BranchSummary[];
        locale: 'en' | 'ur';
        rtl: boolean;
    };
    platformMessages?: PlatformMessageItem[];
    flash: {
        success?: string | null;
        error?: string | null;
    };
    errors: Record<string, string>;
}
