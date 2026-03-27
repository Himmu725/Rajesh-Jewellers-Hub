import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground border-t border-border/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-display text-2xl text-primary mb-4">RAJESH & SONS</h3>
            <p className="text-muted-foreground max-w-sm font-light leading-relaxed">
              Timeless Elegance, Trusted Legacy. Crafting exquisite moments into eternal memories since 1995.
            </p>
          </div>
          
          <div>
            <h4 className="font-display text-lg mb-4 tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-muted-foreground font-light">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/shop" className="hover:text-primary transition-colors">Shop Collection</Link></li>
              <li><Link href="/login" className="hover:text-primary transition-colors">My Account</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-display text-lg mb-4 tracking-wider">Contact</h4>
            <ul className="space-y-2 text-muted-foreground font-light">
              <li>123 Heritage Lane, Diamond District</li>
              <li>contact@rajeshandsons.com</li>
              <li>+91 98765 43210</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border/10 mt-12 pt-8 text-center text-sm text-muted-foreground font-light">
          <p>&copy; {new Date().getFullYear()} Rajesh and Sons Jewellers. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
