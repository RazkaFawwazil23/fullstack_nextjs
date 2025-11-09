import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  console.log("✅ Admin user created:", admin.email);

  // Create demo user
  const userPassword = await bcrypt.hash("user123", 10);
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "Demo User",
      password: userPassword,
      role: "USER",
    },
  });

  console.log("✅ Demo user created:", user.email);

  // Create demo events
  const events = [
    {
      title: "Konser Musik Rock Indonesia",
      description:
        "Konser musik rock terbesar di Indonesia dengan lineup band-band ternama. Jangan lewatkan kesempatan untuk menyaksikan penampilan spektakuler dari band-band favorit Anda!",
      location: "Gelora Bung Karno, Jakarta",
      eventDate: new Date("2025-12-15T19:00:00"),
      price: 250000,
      totalSeats: 5000,
      availableSeats: 5000,
      imageUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a",
      category: "Musik",
      status: "UPCOMING" as const,
    },
    {
      title: "Workshop Web Development",
      description:
        "Workshop intensif tentang web development modern menggunakan Next.js, React, dan TypeScript. Cocok untuk pemula hingga intermediate level.",
      location: "Online via Zoom",
      eventDate: new Date("2025-11-20T09:00:00"),
      price: 150000,
      totalSeats: 100,
      availableSeats: 100,
      category: "Workshop",
      status: "UPCOMING" as const,
    },
    {
      title: "Festival Kuliner Nusantara",
      description:
        "Festival kuliner terbesar yang menampilkan berbagai makanan khas dari seluruh nusantara. Nikmati cita rasa Indonesia dalam satu tempat!",
      location: "Monas, Jakarta Pusat",
      eventDate: new Date("2025-12-01T10:00:00"),
      price: 50000,
      totalSeats: 10000,
      availableSeats: 10000,
      category: "Festival",
      status: "UPCOMING" as const,
    },
    {
      title: "Seminar Digital Marketing 2025",
      description:
        "Pelajari strategi digital marketing terkini dari para ahli industri. Dapatkan insight tentang SEO, social media marketing, dan content strategy.",
      location: "The Kasablanka Hall, Jakarta Selatan",
      eventDate: new Date("2025-11-25T13:00:00"),
      price: 200000,
      totalSeats: 500,
      availableSeats: 500,
      category: "Seminar",
      status: "UPCOMING" as const,
    },
    {
      title: "Stand Up Comedy Night",
      description:
        "Malam penuh tawa bersama komedian-komedian terbaik Indonesia. Siap-siap perut Anda sakit karena tertawa!",
      location: "Teater Jakarta, Taman Ismail Marzuki",
      eventDate: new Date("2025-11-30T20:00:00"),
      price: 100000,
      totalSeats: 300,
      availableSeats: 300,
      category: "Hiburan",
      status: "UPCOMING" as const,
    },
  ];

  for (const event of events) {
    const created = await prisma.event.create({
      data: event,
    });
    console.log(`✅ Event created: ${created.title}`);
  }

  console.log("🎉 Seeding completed!");
  console.log("\n📋 Demo Accounts:");
  console.log("Admin - Email: admin@example.com | Password: admin123");
  console.log("User  - Email: user@example.com  | Password: user123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
