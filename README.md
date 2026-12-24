# Ticketist

Kosovo's event platform — a static recreation of the Ticketist product demo.

## Run locally

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080).

## Demo accounts

Password for every demo account: `Ticketist2026`

- Attendee: `attendee@ticketist.com` (Arta Krasniqi)
- Organizer: `organizer@ticketist.com` (Driton Gashi / Kosovo Tech Hub)
- Admin: `admin@ticketist.com` (Lena Hoxha)

Checkout is a demo. Use card `4242 4242 4242 4242`, any future expiry, and any CVC.

## Stack

Plain HTML, CSS, and JavaScript. Leaflet maps and QR codes run from local vendor files. Bookings and check-ins persist in `localStorage`.
