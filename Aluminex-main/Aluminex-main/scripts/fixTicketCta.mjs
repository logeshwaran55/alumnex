import fs from 'fs';

let s = fs.readFileSync('src/components/events/TicketCtaCard.tsx', 'utf8');

// Add import
s = s.replace(
  'import { AlumnexLogo } from "@/components/common/AlumnexLogo";',
  'import { AlumnexLogo } from "@/components/common/AlumnexLogo";\nimport { withBasePath } from "@/lib/basePath";'
);

// Update Image tag
s = s.replace(
  'src="/images/hero-campus.jpg"',
  'src={withBasePath("/images/hero-campus.jpg")}\n              unoptimized'
);

fs.writeFileSync('src/components/events/TicketCtaCard.tsx', s);
console.log('TicketCtaCard.tsx updated with withBasePath and unoptimized');

