import Link from "next/link";
import { HeartPulse, Mail, MapPin, Phone } from "lucide-react";

import { PUBLIC_NAV, PUBLIC_ROUTES } from "@/constants/routes";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-100 bg-brand-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href={PUBLIC_ROUTES.home} className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gradient text-white">
                <HeartPulse className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-brand-700">
                PH Health Care
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your trusted platform for online doctor consultations, appointments,
              and complete healthcare management.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-brand-800">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {PUBLIC_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-brand-700"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-brand-800">
              Services
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Online Consultation</li>
              <li>Appointment Booking</li>
              <li>Prescription Management</li>
              <li>Medical Reports</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-brand-800">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand-600" />
                Dhaka, Bangladesh
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand-600" />
                +880 1XXX-XXXXXX
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-brand-600" />
                support@phhealthcare.com
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-brand-200 pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {currentYear} PH Health Care. All rights reserved.
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-brand-700">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-brand-700">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
