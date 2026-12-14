-- CreateTable
CREATE TABLE IF NOT EXISTS "footer" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "heritage_note" TEXT,
    "verification_badge" TEXT,
    "corridor_note" TEXT,
    "brand_title" VARCHAR(120),
    "brand_description" TEXT,
    "logo_text" VARCHAR(120),
    "logo_subtext" VARCHAR(120),
    "logo_image_url" TEXT,
    "campus_address" TEXT,
    "email" VARCHAR(160),
    "phone" VARCHAR(64),
    "departments" JSONB DEFAULT '[]'::jsonb,
    "chapters" JSONB DEFAULT '[]'::jsonb,
    "initiatives" JSONB DEFAULT '[]'::jsonb,
    "legal_links" JSONB DEFAULT '[]'::jsonb,
    "copyright_text" TEXT,
    "updated_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "footer_pkey" PRIMARY KEY ("id")
);

-- Seed initial default record if empty
INSERT INTO "footer" (
    "id",
    "heritage_note",
    "verification_badge",
    "corridor_note",
    "brand_title",
    "brand_description",
    "logo_text",
    "logo_subtext",
    "campus_address",
    "email",
    "phone",
    "departments",
    "chapters",
    "initiatives",
    "legal_links",
    "copyright_text"
) VALUES (
    'default',
    'Dedicated exclusively to PPG Institute of Technology (PPGIT)''s legacy of engineering innovation, AI, robotics, and research excellence in Saravanampatti, Coimbatore.',
    'Verified PPG Academic Network',
    'Saravanampatti IT Corridor',
    'Alumnex — PPG Edition',
    'Alumnex — PPG Edition bridges generations of graduates from PPG Institute of Technology, PPG College of Arts & Science, and Allied Institutions. Built to foster mentorship, honor beloved faculty, and empower global alumni fellowship.',
    'PPGIT ALUMNEX',
    'Decennial Heritage • Est. 2008',
    'Campus: NH-209, Sathy Road, Saravanampatti, Coimbatore 641035',
    'alumni@ppg.edu.in',
    '+91 422 236 9900',
    '[
        {"id":"dept-1","label":"Computer Science & Engineering (CSE)","href":"#showcase"},
        {"id":"dept-2","label":"Artificial Intelligence & Data Science (AI&DS)","href":"#showcase"},
        {"id":"dept-3","label":"Electronics & Communication (ECE)","href":"#showcase"},
        {"id":"dept-4","label":"Mechanical & Mechatronics Engineering","href":"#showcase"},
        {"id":"dept-5","label":"Biomedical Engineering (BME)","href":"#showcase"},
        {"id":"dept-6","label":"Information Technology (IT)","href":"#showcase"}
    ]'::jsonb,
    '[
        {"id":"chap-1","label":"PPG Saravanampatti Campus","href":"#city-chapters","badge":"HQ"},
        {"id":"chap-2","label":"Chennai & OMR Chapter","href":"#city-chapters"},
        {"id":"chap-3","label":"Bengaluru Tech Circle","href":"#city-chapters"},
        {"id":"chap-4","label":"Singapore & ASEAN Circle","href":"#city-chapters"},
        {"id":"chap-5","label":"San Jose & Bay Area, CA","href":"#city-chapters"},
        {"id":"chap-6","label":"London & Europe Network","href":"#city-chapters"}
    ]'::jsonb,
    '[
        {"id":"init-1","label":"Staff Tributes Blog","href":"#tributes","iconName":"Heart"},
        {"id":"init-2","label":"Top Ranked PPG Alumni","href":"#showcase","iconName":"Award"},
        {"id":"init-3","label":"PPG Referral Board","href":"#careers","iconName":"Building2"},
        {"id":"init-4","label":"PPG Annual Homecoming","href":"#events","iconName":"Calendar"},
        {"id":"init-5","label":"Alumni Privacy Protection","href":"#privacy","iconName":"ShieldCheck"}
    ]'::jsonb,
    '[
        {"id":"leg-1","label":"Privacy Charter","href":"#privacy"},
        {"id":"leg-2","label":"Verification Standards","href":"#verification"},
        {"id":"leg-3","label":"Terms of Service","href":"#terms"}
    ]'::jsonb,
    '© {year} Alumnex — PPG Institute of Technology (PPGIT). All rights reserved.'
) ON CONFLICT ("id") DO NOTHING;
