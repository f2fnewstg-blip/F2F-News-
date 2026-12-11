import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const aboutcontent = `<p>F2F News Channel is a Telugu digital news platform dedicated to clear, timely and factual reporting. We cover Telangana, Andhra Pradesh, national and international developments with a focus on accuracy, public interest and responsible journalism.</p><p>Our newsroom combines leadership experience with ground reporting, camera operations and digital publishing to keep audiences informed every day.</p>`;

try {
  // Bump updatedat so any time-based cache also refreshes.
  await prisma.websitesettings.update({
    where: { id: "default" },
    data: {
      aboutcontent,
      missioncontent:
        "To deliver clear, timely and factual Telugu news that helps readers understand the issues that shape their communities.",
      visioncontent:
        "To be a trusted digital news destination for Telugu audiences across Telangana, Andhra Pradesh and beyond.",
      valuescontent:
        "Accuracy, fairness, clarity and public interest guide every story we publish.",
      commitmentcontent:
        "We are committed to responsible journalism, careful verification and respectful coverage of the people and places we report on.",
      footertext:
        "F2F News Channel brings factual Telugu news coverage for readers across Telangana, Andhra Pradesh and beyond.",
    },
  });
  console.log("settings updated");
} finally {
  await prisma.$disconnect();
}
