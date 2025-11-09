"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Booking {
  id: string;
  quantity: number;
  totalPrice: number;
  status: string;
  qrCode: string;
  createdAt: string;
  event: {
    id: string;
    title: string;
    eventDate: string;
    location: string;
    imageUrl: string | null;
  };
  tickets: {
    id: string;
    qrCode: string;
    status: string;
    scannedAt: string | null;
  }[];
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated") {
      fetchBookings();
    }
  }, [status, router]);

  const fetchBookings = async () => {
    try {
      const response = await fetch("/api/bookings");
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      CONFIRMED: "bg-green-100 text-green-800",
      PENDING: "bg-yellow-100 text-yellow-800",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return styles[status as keyof typeof styles] || "bg-gray-100 text-gray-800";
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Dashboard Saya
          </h1>
          <p className="text-lg opacity-90">
            Halo, {session?.user?.name || session?.user?.email}! 👋
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Bookings</p>
                <p className="text-3xl font-bold text-indigo-600">
                  {bookings.length}
                </p>
              </div>
              <div className="bg-indigo-100 p-4 rounded-full">
                <svg
                  className="w-8 h-8 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Tickets</p>
                <p className="text-3xl font-bold text-purple-600">
                  {bookings.reduce((sum, b) => sum + b.quantity, 0)}
                </p>
              </div>
              <div className="bg-purple-100 p-4 rounded-full">
                <svg
                  className="w-8 h-8 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Upcoming Events</p>
                <p className="text-3xl font-bold text-green-600">
                  {
                    bookings.filter(
                      (b) =>
                        new Date(b.event.eventDate) > new Date() &&
                        b.status === "CONFIRMED"
                    ).length
                  }
                </p>
              </div>
              <div className="bg-green-100 p-4 rounded-full">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Riwayat Booking
          </h2>

          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎫</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">
                Belum ada booking
              </h3>
              <p className="text-gray-500 mb-6">
                Mulai pesan tiket event favoritmu sekarang!
              </p>
              <button
                onClick={() => router.push("/events")}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
              >
                Lihat Event
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Event Image */}
                    <div className="flex-shrink-0">
                      <div className="relative w-full md:w-32 h-32 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg overflow-hidden">
                        {booking.event.imageUrl ? (
                          <Image
                            src={booking.event.imageUrl}
                            alt={booking.event.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white text-4xl">
                            🎉
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Booking Info */}
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            {booking.event.title}
                          </h3>
                          <p className="text-gray-600 text-sm mb-2">
                            📍 {booking.event.location}
                          </p>
                          <p className="text-gray-600 text-sm">
                            📅 {formatDate(booking.event.eventDate)}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                            booking.status
                          )} mt-2 md:mt-0`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                        <span>🎫 {booking.quantity} tiket</span>
                        <span>💰 {formatPrice(Number(booking.totalPrice))}</span>
                        <span>
                          📆 Booked:{" "}
                          {new Date(booking.createdAt).toLocaleDateString(
                            "id-ID"
                          )}
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-semibold"
                      >
                        Lihat Tiket & QR Code
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  E-Ticket Detail
                </h3>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Event Info */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-bold text-lg mb-2">
                  {selectedBooking.event.title}
                </h4>
                <p className="text-sm text-gray-600">
                  {formatDate(selectedBooking.event.eventDate)}
                </p>
                <p className="text-sm text-gray-600">
                  {selectedBooking.event.location}
                </p>
              </div>

              {/* Booking QR Code */}
              <div className="mb-6 text-center">
                <p className="text-sm font-semibold text-gray-700 mb-3">
                  Booking QR Code
                </p>
                {selectedBooking.qrCode && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedBooking.qrCode}
                    alt="Booking QR"
                    className="mx-auto w-48 h-48 border-2 border-gray-200 rounded-lg"
                  />
                )}
              </div>

              {/* Individual Tickets */}
              <div>
                <h4 className="font-bold text-lg mb-3">
                  Individual Tickets ({selectedBooking.tickets.length})
                </h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {selectedBooking.tickets.map((ticket, index) => (
                    <div
                      key={ticket.id}
                      className="border border-gray-200 rounded-lg p-4 text-center"
                    >
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        Ticket #{index + 1}
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ticket.qrCode}
                        alt={`Ticket ${index + 1}`}
                        className="mx-auto w-32 h-32 mb-2"
                      />
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                          ticket.status === "USED"
                            ? "bg-gray-200 text-gray-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {ticket.status}
                      </span>
                      {ticket.scannedAt && (
                        <p className="text-xs text-gray-500 mt-1">
                          Scanned: {new Date(ticket.scannedAt).toLocaleString("id-ID")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Info */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  💡 Tunjukkan QR code ini saat memasuki event. Setiap tiket
                  hanya dapat digunakan sekali.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
