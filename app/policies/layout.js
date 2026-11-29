// The policies page is a client component, which can't export metadata, so it lives here.
export const metadata = {
  title: "Salon Policies",
  description:
    "Appointment, walk-in, late arrival, payment and repair policies at Bee You Nail & Spa in El Cajon.",
  alternates: { canonical: "/policies" },
};

export default function PoliciesLayout({ children }) {
  return children;
}
