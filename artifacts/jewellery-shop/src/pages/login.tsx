import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useLocation, Link } from "wouter";
import { Input } from "@/components/ui/Input";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const { setAuth } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLoginUser({
    mutation: {
      onSuccess: (data) => {
        setAuth(data.user, data.token);
        toast({ title: "Welcome back", description: "Successfully logged in." });
        setLocation("/");
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Login Failed", description: err.error?.error || "Invalid credentials" });
      }
    }
  });

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate({ data });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md bg-card p-8 border border-border shadow-2xl">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl mb-2 text-primary">Welcome Back</h1>
          <p className="text-muted-foreground font-light">Sign in to your account</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Input 
              type="email" 
              placeholder="Email Address" 
              {...form.register("email")}
              className={form.formState.errors.email ? "border-destructive" : ""}
            />
            {form.formState.errors.email && <p className="text-xs text-destructive mt-1">{form.formState.errors.email.message}</p>}
          </div>

          <div>
            <Input 
              type="password" 
              placeholder="Password" 
              {...form.register("password")}
              className={form.formState.errors.password ? "border-destructive" : ""}
            />
            {form.formState.errors.password && <p className="text-xs text-destructive mt-1">{form.formState.errors.password.message}</p>}
          </div>

          <LuxuryButton type="submit" className="w-full" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "Authenticating..." : "Sign In"}
          </LuxuryButton>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link href="/register" className="text-primary hover:underline underline-offset-4">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
