import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Languages, LogOut, User as UserIcon, Mail } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

const Profile = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { toast } = useToast();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleSignOut = async () => {
        try {
            await supabase.auth.signOut();
            navigate("/");
        } catch (error: any) {
            toast({
                title: "Error signing out",
                description: error.message,
                variant: "destructive",
            });
        }
    };

    const getUserInitials = () => {
        if (!user?.email) return "U";
        return user.email.substring(0, 2).toUpperCase();
    };

    const getUserName = () => {
        if (user?.user_metadata?.full_name) return user.user_metadata.full_name;
        return user?.email?.split("@")[0] || "User";
    };

    if (loading) {
        return (
            <AppShell>
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <div className="min-h-screen bg-slate-50/50 pb-24">
                <header className="px-6 pt-8 pb-6 bg-white/50 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-100">
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t("profile.title")}</h1>
                </header>

                <main className="px-6 mt-6 space-y-6 max-w-2xl mx-auto">
                    {/* User Info Card */}
                    <Card className="border-none shadow-sm bg-white overflow-hidden">
                        <div className="h-32 bg-gradient-to-r from-blue-500/10 to-purple-500/10 w-full" />
                        <div className="px-6 relative">
                            <div className="absolute -top-12 left-6">
                                <Avatar className="h-24 w-24 border-4 border-white shadow-sm">
                                    <AvatarImage src={user?.user_metadata?.avatar_url} />
                                    <AvatarFallback className="text-2xl font-semibold text-primary bg-blue-50">
                                        {getUserInitials()}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                            <div className="pt-14 pb-6">
                                <h2 className="text-2xl font-bold text-slate-900">{getUserName()}</h2>
                                <div className="flex items-center gap-2 text-slate-500 mt-1">
                                    <Mail className="w-4 h-4" />
                                    <span className="text-sm">{user?.email}</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Settings Group */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider px-2">{t("profile.settings")}</h3>

                        <Card className="border- border-slate-100 shadow-sm">
                            <CardContent className="p-0 divide-y divide-slate-100">
                                <div className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-blue-50 p-2 rounded-full">
                                            <Languages className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-900">{t("profile.language")}</p>
                                            <p className="text-xs text-slate-500">{t("profile.changeLanguage")}</p>
                                        </div>
                                    </div>
                                    <LanguageSwitcher />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="pt-4">
                        <Button
                            variant="destructive"
                            className="w-full"
                            onClick={handleSignOut}
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            {t("profile.signOut")}
                        </Button>
                    </div>
                </main>
            </div>
        </AppShell>
    );
};

export default Profile;
