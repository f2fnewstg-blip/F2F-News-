const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.websitesettings.upsert({
  where: { id: 'default' },
  update: { favicon: '/images/f2f-favicon.jpg' },
  create: { id: 'default', favicon: '/images/f2f-favicon.jpg' },
}).then((s) => {
  console.log('favicon set', s.favicon);
  return p.$disconnect();
}).catch(async (e) => {
  console.error(e);
  await p.$disconnect();
  process.exit(1);
});
