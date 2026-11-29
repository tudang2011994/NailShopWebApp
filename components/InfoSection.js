import Link from 'next/link';
import Image from 'next/image';
import { BOOKING_URL } from "@/lib/links";

export default function InfoSection() {
  const items = [
    {
      image: "/images/nails1.jpg",
      title: "Booking Our Service",
      icon: "💎",
      link: BOOKING_URL,
      description: "Book our nail services easily through our online booking system.",
      altText: "Image showing the booking service for nail treatments"
    },
    {
      image: "/images/nails2.jpg",
      title: "Menu",
      icon: "😊",
      link: "/menu",
      description: "Explore our wide range of nail services and treatments.",
      altText: "Image showing the nail services menu"
    },
    {
      image: "https://res.cloudinary.com/dk9cq2dqn/image/upload/v1754773233/pedicure_jbukqf.webp",
      title: "Monthly Specials",
      icon: "❤️",
      link: "/deals",
      description: "Check out our monthly specials and discounts on nail services.",
      altText: "Image showing the monthly specials for nails"
    },
  ];

  return (
    <section className="bg-[#FAF6F2] py-12" aria-labelledby="info-section">
      <h2 id="info-section" className="sr-only">Explore Our Services</h2> {/* Invisible heading for SEO */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-6">
        {items.map((item, index) => (
          <article key={index} className="text-center block" aria-labelledby={`item-${index}`}>
            <Link href={item.link} passHref>
              <header>
                {/* next/image resizes the photo to the card size and serves WebP/AVIF */}
                <div className="relative w-full h-80">
                  <Image
                    src={item.image}
                    alt={item.altText}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    quality={70}
                    className="object-cover rounded-lg shadow-md"
                  />
                </div>
                <h3 className="text-xl font-bold mt-4">
                  {item.icon} {item.title}
                </h3>
              </header>
              <p className="mt-2 text-gray-600">{item.description}</p>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
