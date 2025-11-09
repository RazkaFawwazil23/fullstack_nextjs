import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";
import QRCode from "qrcode";
import { Prisma } from "@prisma/client";

const bookingSchema = z.object({
  eventId: z.string(),
  quantity: z.number().int().min(1, "Quantity minimal 1"),
  paymentMethod: z.string().optional(),
});

// GET user bookings
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const bookings = await prisma.booking.findMany({
      where: { userId: session.user.id },
      include: {
        event: true,
        tickets: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Get bookings error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data booking" },
      { status: 500 }
    );
  }
}

// POST create booking
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validated = bookingSchema.parse(body);

    // Get event
    const event = await prisma.event.findUnique({
      where: { id: validated.eventId },
    });

    if (!event) {
      return NextResponse.json({ error: "Event tidak ditemukan" }, { status: 404 });
    }

    // Check availability
    if (event.availableSeats < validated.quantity) {
      return NextResponse.json(
        { error: "Kursi tidak tersedia" },
        { status: 400 }
      );
    }

    const totalPrice = Number(event.price) * validated.quantity;

    // Create booking with tickets in transaction
    const booking = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Create booking
      const newBooking = await tx.booking.create({
        data: {
          userId: session.user.id,
          eventId: validated.eventId,
          quantity: validated.quantity,
          totalPrice,
          paymentMethod: validated.paymentMethod || "manual",
          status: "CONFIRMED",
        },
      });

      // Generate QR code for booking
      const bookingQR = await QRCode.toDataURL(
        `BOOKING:${newBooking.id}`,
        { errorCorrectionLevel: "H" }
      );

      // Update booking with QR
      await tx.booking.update({
        where: { id: newBooking.id },
        data: { qrCode: bookingQR },
      });

      // Create tickets
      const ticketPromises = Array.from({ length: validated.quantity }).map(
        async (_, index) => {
          const ticketQR = await QRCode.toDataURL(
            `TICKET:${newBooking.id}:${index + 1}`,
            { errorCorrectionLevel: "H" }
          );

          return tx.ticket.create({
            data: {
              bookingId: newBooking.id,
              qrCode: ticketQR,
            },
          });
        }
      );

      await Promise.all(ticketPromises);

      // Update available seats
      await tx.event.update({
        where: { id: validated.eventId },
        data: {
          availableSeats: {
            decrement: validated.quantity,
          },
        },
      });

      return newBooking;
    });

    // Get full booking with relations
    const fullBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
      include: {
        event: true,
        tickets: true,
      },
    });

    return NextResponse.json(fullBooking, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validasi gagal", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Create booking error:", error);
    return NextResponse.json(
      { error: "Gagal membuat booking" },
      { status: 500 }
    );
  }
}
