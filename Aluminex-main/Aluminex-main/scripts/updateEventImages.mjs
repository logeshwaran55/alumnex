import fs from 'fs';

let content = fs.readFileSync('src/lib/adminDataStore.ts', 'utf8');

// Normalize CRLF to LF for matching, or match regex
content = content.replace(/description:\s*string;(\r?\n)}/m, 'description: string;$1  imageUrl?: string;$1}');

// Update event 1
content = content.replace(
  /featuredGuest:\s*"Dr\. K\. Anandakrishnan[^"]+",(\r?\n)\s*description:\s*"[^"]+"/m,
  (m, nl) => `${m},$1    imageUrl: "/images/ppg-tech-entrance.jpg"`
);

// Update event 2
content = content.replace(
  /featuredGuest:\s*"Vignesh Velmurugan[^"]+",(\r?\n)\s*description:\s*"[^"]+"/m,
  (m, nl) => `${m},$1    imageUrl: "/images/hero-campus-2.jpg"`
);

// Update event 3
content = content.replace(
  /featuredGuest:\s*"Bay Area Senior Engineering Leaders[^"]+",(\r?\n)\s*description:\s*"[^"]+"/m,
  (m, nl) => `${m},$1    imageUrl: "/images/hero-grad-hall.jpg"`
);

fs.writeFileSync('src/lib/adminDataStore.ts', content);
console.log('Successfully updated src/lib/adminDataStore.ts');

