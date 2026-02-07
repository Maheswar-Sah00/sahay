import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Eye, EyeOff, Mail, Lock, User, UserCircle } from "lucide-react";
import { z } from "zod";
import { useLanguage } from "@/contexts/LanguageContext";
import sahayLogo from "@/assets/sahay-logo.png";
import { cn } from "@/lib/utils";

const authSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Name must be at least 2 characters").optional(),
  role: z.enum(["teacher", "crp"], { errorMap: () => ({ message: "Please select a role" }) }).optional(),
});

const Auth = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const isLogin = searchParams.get("mode") !== "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"teacher" | "crp">("teacher");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; fullName?: string; role?: string }>({});
  const navigate = useNavigate();

  useEffect(() => {
    setErrors({});
  }, [isLogin]);
  const { toast } = useToast();
  const { t } = useLanguage();

  const redirectBasedOnRole = async (userId: string) => {
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .single();

    if (roleData?.role === 'crp' || roleData?.role === 'admin') {
      navigate("/crp");
    } else {
      navigate("/dashboard");
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setTimeout(() => {
          redirectBasedOnRole(session.user.id);
        }, 0);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        redirectBasedOnRole(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const validateForm = () => {
    try {
      if (isLogin) {
        authSchema.pick({ email: true, password: true }).parse({ email, password });
      } else {
        authSchema.parse({ email, password, fullName, role });
      }
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: { email?: string; password?: string; fullName?: string } = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as keyof typeof fieldErrors] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast({
          title: t("auth.welcomeBackToast"),
          description: t("auth.loggedIn"),
        });
      } else {
        const redirectUrl = `${window.location.origin}/dashboard`;
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
            data: {
              full_name: fullName,
              selected_role: role,
            },
          },
        });
        if (error) throw error;

        toast({
          title: t("auth.accountCreated"),
          description: t("auth.teacherAccess"),
        });
      }
    } catch (error: any) {
      let errorMessage = error.message;
      if (error.message.includes("User already registered")) {
        errorMessage = "An account with this email already exists. Please sign in instead.";
      } else if (error.message.includes("Invalid login credentials")) {
        errorMessage = "Invalid email or password. Please try again.";
      }
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col px-6 py-8">
      <div className="flex-1 flex flex-col items-center justify-center max-w-sm mx-auto w-full">
        {/* Logo - using full logo image without box - BIGGER */}
        <div className="flex justify-center mb-6">
          <Link to="/">
            <img
              src={sahayLogo}
              alt="Sahay"
              className="h-40 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-1">
            {t("auth.welcomeTitle")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("auth.empowering")}
          </p>
        </div>

        {/* Sign In / Sign Up Toggle */}
        <div className="w-full bg-secondary/50 rounded-full p-1 mb-6">
          <div className="flex">
            <button
              type="button"
              onClick={() => setSearchParams({ mode: "login" })}
              className={cn(
                "flex-1 py-2.5 text-sm font-medium rounded-full transition-all",
                isLogin
                  ? "bg-white text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({ mode: "signup" })}
              className={cn(
                "flex-1 py-2.5 text-sm font-medium rounded-full transition-all",
                !isLogin
                  ? "bg-white text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Sign Up
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-4">

          {/* Full Name Field - Only for Sign Up */}
          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm text-muted-foreground">Full Name</Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className={cn(
                    "h-14 pl-12 rounded-2xl border-border bg-secondary/30",
                    errors.fullName && "border-destructive"
                  )}
                />
              </div>
              {errors.fullName && (
                <p className="text-xs text-destructive">{errors.fullName}</p>
              )}
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm text-muted-foreground">{t("common.email")}</Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@school.edu"
                className={cn(
                  "h-14 pl-12 rounded-2xl border-border bg-secondary/30",
                  errors.email && "border-destructive"
                )}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm text-muted-foreground">{t("common.password")}</Label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={cn(
                  "h-14 pl-12 pr-12 rounded-2xl border-border bg-secondary/30",
                  errors.password && "border-destructive"
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password}</p>
            )}
          </div>

          {/* Role Selection - Only for Sign Up */}
          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="role" className="text-sm text-muted-foreground">Your Role</Label>
              <div className="relative">
                <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as "teacher" | "crp")}
                  className={cn(
                    "h-14 pl-12 pr-4 rounded-2xl border-border bg-secondary/30 w-full",
                    "text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                    errors.role && "border-destructive"
                  )}
                >
                  <option value="teacher">Teacher</option>
                  <option value="crp">Curriculum Resource Person (CRP)</option>
                </select>
              </div>
              {errors.role && (
                <p className="text-xs text-destructive">{errors.role}</p>
              )}
            </div>
          )}

          {/* Forgot Password - Only for Sign In */}
          {isLogin && (
            <div className="text-right">
              <button type="button" className="text-sm text-primary hover:underline">
                Forgot Password?
              </button>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-14 text-base font-semibold rounded-2xl shadow-lg shadow-primary/25 mt-4"
            disabled={loading}
          >
            {loading ? "Loading..." : "Get Started"}
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </form>

        {/* Terms */}
        <p className="text-xs text-muted-foreground text-center mt-6">
          {t("auth.agreeTo")}{" "}
          <button type="button" className="text-primary hover:underline">{t("auth.terms")}</button>
          {" & "}
          <button type="button" className="text-primary hover:underline">{t("auth.privacyPolicy")}</button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
