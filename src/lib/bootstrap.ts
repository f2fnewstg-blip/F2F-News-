import { ArticleStatus, UserRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { BRANCH_ADDRESS, BRANCH_MAPS_EMBED, DEFAULT_CATEGORIES } from "@/lib/constants";
import { prisma } from "@/lib/db";

/**
 * First-deploy bootstrap: only runs when the DB has zero categories.
 * Upserts starter content — never deletes or resets existing production rows.
 */
let bootstrapped = false;
let inflight: Promise<void> | null = null;

export async function ensureBootstrapContent() {
  if (bootstrapped) return;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const [categoryCount, articleCount] = await Promise.all([
        prisma.category.count(),
        prisma.newsarticle.count({ where: { status: ArticleStatus.PUBLISHED } }),
      ]);
      if (categoryCount > 0 && articleCount > 0) {
        bootstrapped = true;
        return;
      }

      const email = (process.env.ADMIN_EMAIL || "owner@f2fnews.com").toLowerCase();
      const password = process.env.ADMIN_PASSWORD || "Owner@F2F2026!";
      const passwordhash = await hash(password, 12);

      const admin = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          name: process.env.ADMIN_NAME || "F2F Owner",
          email,
          passwordhash,
          role: UserRole.ADMIN,
        },
      });

      if (categoryCount === 0) {
        for (const category of DEFAULT_CATEGORIES) {
          const image = `/images/categories/${category.slug}.jpg`;
          await prisma.category.upsert({
            where: { slug: category.slug },
            update: {
              name: category.name,
              nameen: category.nameen,
              sortorder: category.sortorder,
              isactive: true,
              image,
            },
            create: {
              name: category.name,
              nameen: category.nameen,
              slug: category.slug,
              sortorder: category.sortorder,
              image,
              description: `${category.nameen} news from F2F News Channel.`,
              seotitle: `${category.name} | F2F News Channel`,
              metadescription: `Latest ${category.nameen} news and updates from F2F News Channel.`,
            },
          });
        }

        await prisma.websitesettings.upsert({
          where: { id: "default" },
          update: {
            websitename: "F2F News Channel",
            tagline: "FACTS 2 FACE",
            logo: "/images/f2f-logo.png",
            contactemail: "f2fnewes9885@gmail.com",
            contactphone: "+91 90305 40026",
            contactphonealt: "+91 97054 40026",
            contactphonealtlabel: "Gaddala Thirupathi Rao",
            contactaddress: BRANCH_ADDRESS,
            mapsembedurl: BRANCH_MAPS_EMBED,
            youtubeurl: "https://www.youtube.com/channel/UCXujTnKYyfZV1JA3Burj2FQ",
            youtubchannelurl: "https://www.youtube.com/channel/UCXujTnKYyfZV1JA3Burj2FQ",
            footertext:
              "F2F News Channel brings factual Telugu news coverage for readers across Telangana, Andhra Pradesh and beyond.",
            seodefaulttitle: "F2F News Channel | Telugu News",
            seodefaultdescription:
              "F2F News Channel - Latest Telugu news from Telangana, Andhra Pradesh, national and international desk.",
            newsletterenabled: true,
          },
          create: {
            id: "default",
            websitename: "F2F News Channel",
            tagline: "FACTS 2 FACE",
            logo: "/images/f2f-logo.png",
            favicon: "/favicon.ico",
            contactemail: "f2fnewes9885@gmail.com",
            contactphone: "+91 90305 40026",
            contactphonealt: "+91 97054 40026",
            contactphonealtlabel: "Gaddala Thirupathi Rao",
            contactaddress: BRANCH_ADDRESS,
            mapsembedurl: BRANCH_MAPS_EMBED,
            youtubeurl: "https://www.youtube.com/channel/UCXujTnKYyfZV1JA3Burj2FQ",
            youtubchannelurl: "https://www.youtube.com/channel/UCXujTnKYyfZV1JA3Burj2FQ",
            footertext:
              "F2F News Channel brings factual Telugu news coverage for readers across Telangana, Andhra Pradesh and beyond.",
            seodefaulttitle: "F2F News Channel | Telugu News",
            seodefaultdescription:
              "F2F News Channel - Latest Telugu news from Telangana, Andhra Pradesh, national and international desk.",
            newsletterenabled: true,
          },
        });
      }

      const categories = await prisma.category.findMany({ orderBy: { sortorder: "asc" } });
      if (categories.length === 0) {
        bootstrapped = true;
        return;
      }

      const telangana = categories.find((c) => c.slug === "telangana") ?? categories[0];
      const politics = categories.find((c) => c.slug === "politics") ?? categories[0];
      const cinema = categories.find((c) => c.slug === "cinema") ?? categories[0];

      if (articleCount === 0) {
        const sampleArticles = [
          {
            title: "తెలంగాణలో ముఖ్యమైన అభివృద్ధి పథకాలపై సమీక్ష",
            slug: "telangana-development-schemes-review",
            excerpt:
              "తెలంగాణలో కీలక అభివృద్ధి పథకాల అమలుపై అధికారులు సమీక్ష నిర్వహించారు. వివరాలు త్వరలో నవీకరించబడతాయి.",
            content:
              "<p>తెలంగాణ రాష్ట్రంలో కీలక అభివృద్ధి పథకాల అమలు పరిస్థితిపై అధికారులు సమీక్ష నిర్వహించారు.</p><p>ఈ వార్తా నమూనా F2F News Channel CMS ను పరీక్షించడానికి సీడ్ డేటాగా జోడించబడింది. అడ్మిన్ ప్యానెల్ నుంచి సవరించండి లేదా తొలగించండి.</p>",
            categoryid: telangana.id,
            isfeatured: true,
            isbreaking: true,
            istrending: true,
          },
          {
            title: "రాజకీయ పరిణామాలు: కీలక సమావేశాలు కొనసాగుతున్నాయి",
            slug: "political-developments-key-meetings",
            excerpt:
              "రాజకీయ పార్టీల్లో కీలక చర్చలు కొనసాగుతున్నాయి. అధికారిక వివరాలు వచ్చిన వెంటనే నవీకరణ ఇవ్వబడుతుంది.",
            content:
              "<p>రాజకీయ వర్గాల్లో కీలక సమావేశాలు కొనసాగుతున్నాయి.</p><p>ఇది డెమో ఆర్టికల్. ప్రచురణకు ముందు వాస్తవ విషయాలతో నవీకరించండి.</p>",
            categoryid: politics.id,
            isfeatured: true,
            isbreaking: false,
            istrending: true,
          },
          {
            title: "సినిమా అప్డేట్: కొత్త ప్రాజెక్టులపై ఉత్సాహం",
            slug: "cinema-update-new-projects",
            excerpt:
              "తెలుగు సినిమా రంగంలో కొత్త ప్రాజెక్టులపై చర్చలు జరుగుతున్నాయి. అధికారిక ప్రకటనలు రాగానే అప్డేట్ చేస్తాం.",
            content:
              "<p>తెలుగు సినిమా ఇండస్ట్రీలో కొత్త ప్రాజెక్టులపై ఉత్సాహం కనిపిస్తోంది.</p><p>ఇది నమూనా కంటెంట్ మాత్రమే.</p>",
            categoryid: cinema.id,
            isfeatured: false,
            isbreaking: false,
            istrending: false,
          },
        ] as const;

        for (const article of sampleArticles) {
          const categoryImage =
            categories.find((c) => c.id === article.categoryid)?.image ||
            `/images/categories/${
              article.categoryid === cinema.id
                ? "cinema"
                : article.categoryid === politics.id
                  ? "politics"
                  : "telangana"
            }.jpg`;

          await prisma.newsarticle.upsert({
            where: { slug: article.slug },
            update: {},
            create: {
              title: article.title,
              slug: article.slug,
              excerpt: article.excerpt,
              content: article.content,
              categoryid: article.categoryid,
              authorid: admin.id,
              featuredimage: categoryImage,
              status: ArticleStatus.PUBLISHED,
              publishedat: new Date(),
              isfeatured: article.isfeatured,
              isbreaking: article.isbreaking,
              istrending: article.istrending,
              seotitle: `${article.title} | F2F News`,
              metadescription: article.excerpt,
              imagealt: article.title,
            },
          });
        }
      }

      const videoCount = await prisma.video.count();
      if (videoCount === 0) {
        const youtubeid = "E7Bi-a4lMFs";
        const slug = "f2f-news-promo-special";
        await prisma.video.upsert({
          where: { slug },
          update: {},
          create: {
            title: "F2F News Channel - Promo Special",
            slug,
            description: "Watch the latest promo special from F2F News Channel.",
            youtubeurl: `https://www.youtube.com/watch?v=${youtubeid}`,
            youtubeid,
            thumbnail: `https://i.ytimg.com/vi/${youtubeid}/hqdefault.jpg`,
            categoryid: telangana.id,
            isfeatured: true,
            ispublished: true,
            publishedat: new Date("2026-11-25T07:09:07+00:00"),
          },
        });
      }

      console.info("[bootstrap] Empty database primed with categories and sample news.");
      bootstrapped = true;
    } catch (error) {
      console.error("[bootstrap] Failed to prime empty database", error);
      // Allow a later request to retry on cold start.
      bootstrapped = false;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}
