import { PrismaClient } from '@prisma/client';
export declare const supabase: import("@supabase/supabase-js").SupabaseClient<any, "public", "public", any, any>;
export declare class SupabaseAuthService {
    private prisma;
    constructor(prisma: PrismaClient);
    createUserFromSupabase(supabaseUser: any): Promise<any>;
    createUserTier(userId: string, tier: string): Promise<any>;
    updateUserTier(userId: string, newTier: string, stripeCustomerId?: string, stripeSubscriptionId?: string): Promise<void>;
    getUserWithTier(userId: string): Promise<any>;
    checkGenerationLimit(userId: string): Promise<{
        allowed: boolean;
        reason?: string;
        limits: any;
    }>;
    incrementGenerationUsage(userId: string): Promise<void>;
    resetDailyUsage(): Promise<void>;
    resetMonthlyUsage(): Promise<void>;
    validateSupabaseToken(token: string): Promise<import("@supabase/supabase-js").AuthUser>;
}
//# sourceMappingURL=supabaseAuth.d.ts.map