import Link from "next/link";
import { Calendar, Shield, Stethoscope, Video } from "lucide-react";

import { FeaturedDoctors } from "@/components/doctors";
import { PUBLIC_ROUTES } from "@/constants/routes";

const features = [
  {
    icon: Stethoscope,
    title: "Expert Doctors",
    description: "Browse qualified specialists across multiple medical fields",
  },
  {
    icon: Calendar,
    title: "Easy Booking",
    description: "Book appointments online with real-time schedule availability",
  },
  {
    icon: Video,
    title: "Video Consultations",
    description: "Connect with your doctor remotely through secure video calls",
  },
  {
    icon: Shield,
    title: "Secure Records",
    description: "Manage prescriptions and medical reports in one place",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-brand-50">
        <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="space-y-6">
            <span className="inline-block rounded-full bg-brand-100 px-4 py-1 text-sm font-medium text-brand-700">
              Trusted Healthcare Platform
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-brand-800 sm:text-5xl lg:text-6xl">
              Your Health,{" "}
              <span className="text-brand-gradient">Our Priority</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Book appointments with expert doctors, manage prescriptions, and
              access quality healthcare — all from one place.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={PUBLIC_ROUTES.doctors}
                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-brand-700"
              >
                Find a Doctor
              </Link>
              <Link
                href={PUBLIC_ROUTES.register}
                className="inline-flex h-11 items-center justify-center rounded-md border border-brand-200 bg-white px-8 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-brand-800">Why PH Health Care?</h2>
            <p className="mt-2 text-muted-foreground">
              Everything you need for modern healthcare management
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-brand-100 bg-brand-50/30 p-6 text-center"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-gradient text-white">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-brand-800">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeaturedDoctors />
    </>
  );
}
