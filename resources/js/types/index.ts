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

export interface SharedProps {
    [key: string]: unknown;
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string | null;
            permissions: string[];
        } | null;
    };
    context: {
        company: CompanySummary | null;
        branch: BranchSummary | null;
        warehouse: { id: number; name: string; code: string } | null;
        available_companies: Array<{ id: number; name: string; code: string; role: string }>;
        available_branches: BranchSummary[];
        locale: 'en' | 'ur';
        rtl: boolean;
    };
    flash: {
        success?: string | null;
        error?: string | null;
    };
    errors: Record<string, string>;
}

