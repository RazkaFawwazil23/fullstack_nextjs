import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// POST verify/scan ticket
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { ticketId } = await req.json();

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        booking: {
          include: {
            event: true,
            user: true,
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { error: "Ticket tidak ditemukan" },
        { status: 404 }
      );
    }

    if (ticket.status === "USED") {
      return NextResponse.json(
        {
          error: "Ticket sudah digunakan",
          scannedAt: ticket.scannedAt,
        },
        { status: 400 }
      );
    }

    if (ticket.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Ticket sudah dibatalkan" },
        { status: 400 }
      );
    }

    // Update ticket status
    const updatedTicket = await prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status: "USED",
        scannedAt: new Date(),
      },
      include: {
        booking: {
          include: {
            event: true,
            user: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Ticket berhasil diverifikasi",
      ticket: updatedTicket,
    });
  } catch (error) {
    console.error("Verify ticket error:", error);
    return NextResponse.json(
      { error: "Gagal memverifikasi ticket" },
      { status: 500 }
    );
  }
}
