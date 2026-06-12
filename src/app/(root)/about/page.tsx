import Link from "next/link";
import { HeartPulse, Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PUBLIC_ROUTES } from "@/constants/routes";

const values = [
  {
    title: "Patient-first care",
    description:
      "We put patients at the center of every decision, making healthcare accessible and convenient.",
  },
  {
    title: "Trusted professionals",
    description:
      "Our platform connects you with verified doctors and healthcare specialists.",
  },
  {
    title: "Modern technology",
    description:
      "From online booking to video consultations, we use technology to improve your care experience.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-brand-50/50">
      <section className="bg-brand-gradient py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
            <HeartPulse className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-bold">About PH Health Care</h1>
          <p className="mt-4 text-lg text-white/90">
            A modern healthcare platform connecting patients with expert doctors
            for better, faster, and more accessible medical care.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-brand-800">Our Mission</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              PH Health Care was built to simplify how people access medical
              services. We believe everyone deserves timely access to quality
              healthcare — whether booking an in-person visit, managing
              prescriptions, or consulting a doctor through video call.
            </p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Our platform supports the full patient journey: discover doctors,
              book appointments, make payments, attend consultations, and keep
              your health records organized in one secure place.
            </p>
            <Button asChild className="mt-6">
              <Link href={PUBLIC_ROUTES.doctors}>Find a Doctor</Link>
            </Button>
          </div>

          <div className="space-y-4">
            {values.map((value) => (
              <Card key={value.title} className="border-brand-100">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-brand-800">{value.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {value.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-brand-100 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-brand-800">
            Contact Us
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            <Card className="border-brand-100 text-center">
              <CardContent className="flex flex-col items-center gap-3 p-6">
                <MapPin className="h-6 w-6 text-brand-600" />
                <p className="font-medium text-brand-800">Address</p>
                <p className="text-sm text-muted-foreground">
                  Dhaka, Bangladesh
                </p>
              </CardContent>
            </Card>
            <Card className="border-brand-100 text-center">
              <CardContent className="flex flex-col items-center gap-3 p-6">
                <Phone className="h-6 w-6 text-brand-600" />
                <p className="font-medium text-brand-800">Phone</p>
                <p className="text-sm text-muted-foreground">+880 1XXX-XXXXXX</p>
              </CardContent>
            </Card>
            <Card className="border-brand-100 text-center">
              <CardContent className="flex flex-col items-center gap-3 p-6">
                <Mail className="h-6 w-6 text-brand-600" />
                <p className="font-medium text-brand-800">Email</p>
                <p className="text-sm text-muted-foreground">
                  support@phhealthcare.com
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
