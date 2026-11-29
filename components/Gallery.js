// Instagram feed (Curator.io): "Follow our journey"
'use client';
import { useEffect, useRef } from 'react';

export default function FollowJourney() {
  const sectionRef = useRef(null);

  useEffect(() => {
    // Load the Curator script (~250 KB with the Facebook code it pulls in) only when the
    // visitor scrolls close to this section, so it doesn't slow down the first page load.
    const loadFeed = () => {
      if (document.getElementById('curator-script')) return; // only once
      const script = document.createElement('script');
      script.id = 'curator-script';
      script.src = 'https://cdn.curator.io/published/67ce8903-93a1-4bcf-9ac5-1ff00f7bb57d.js';
      script.async = true;
      document.body.appendChild(script);
    };

    if (!('IntersectionObserver' in window)) {
      loadFeed();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadFeed();
          observer.disconnect();
        }
      },
      { rootMargin: '600px' } // start a little before it comes on screen
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="bg-white py-12 px-6 text-center">
      <h2 className="text-3xl font-semibold mb-8">Follow our journey</h2>
      <div id="curator-feed-default-feed-layout" className="mx-auto max-w-screen-xl min-h-[300px]">
        <a href="https://curator.io" target="_blank" className="crt-logo crt-tag" rel="noopener noreferrer">
          Powered by Curator.io
        </a>
      </div>
    </section>
  );
}
