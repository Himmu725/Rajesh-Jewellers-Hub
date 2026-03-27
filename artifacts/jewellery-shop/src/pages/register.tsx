import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useLocation, Link } from "wouter";
import { Input } from "@/components/ui/Input";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { useToast } from "@/hooks/use-toast";

const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const { setAuth } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const registerMutation = useRegisterUser({
    mutation: {
      onSuccess: (data) => {
        setAuth(data.user, data.token);
        toast({ title: "Account Created", description: "Welcome to Rajesh & Sons." });
        setLocation("/");
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Registration Failed", description: err.error?.error || "Error creating account" });
      }
    }
  });

  const onSubmit = (data: RegisterForm) => {
    registerMutation.mutate({ data });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md bg-card p-8 border border-border shadow-2xl">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl mb-2 text-primary">Create Account</h1>
          <p className="text-muted-foreground font-light">Join our exclusive clientele</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Input 
              placeholder="Full Name" 
              {...form.register("name")}
              className={form.formState.errors.name ? "border-destructive" : ""}
            />
            {form.formState.errors.name && <p className="text-xs text-destructive mt-1">{form.formState.errors.name.message}</p>}
          </div>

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

          <LuxuryButton type="submit" className="w-full" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? "Creating Account..." : "Register"}
          </LuxuryButton>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline underline-offset-4">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
