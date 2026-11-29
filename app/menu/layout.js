// The menu page is a client component, which can't export metadata, so it lives here.
export const metadata = {
  title: "Menu & Services",
  description:
    "Manicures, pedicures, acrylic and Gel-X full sets, dip powder, eyelashes, facials and waxing " +
    "at Bee You Nail & Spa in El Cajon, near La Mesa.",
  alternates: { canonical: "/menu" },
};

export default function MenuLayout({ children }) {
  return children;
}
