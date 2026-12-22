---
title: Steady Hand
order: 10
home: false
kind: Barbershop · Booking
category: business
year: 2026
line: A four-chair barbershop in Toronto. A 3D razor opens as you scroll, every barber has their own tool, and booking takes four taps.
fact: 3D razor, opens on scroll
role: Design, 3D & development, solo
stack: Blender · Vite · React · TypeScript
concept: true
demo: /demos/steady-hand/
url: kkthrrn.space/demos/steady-hand
preview: /previews/steady-hand-d.webp
previewMobile: /previews/steady-hand-m.webp
stats:
  - { value: "60", label: frames of a 3D razor, rendered in Blender }
  - { value: "4", label: "taps to book: service, barber, time, you" }
  - { value: "5", label: "tools modelled in 3D, razor included" }
  - { value: "390px", label: books from a phone }
next: patternwisp
---

## The task

Barbershops sell the same thing — a haircut — so the site has to sell the feeling of the place, then get out of the way. Steady Hand is a concept for a four-chair shop on Ossington Avenue in Toronto: a first screen people remember, and a booking flow that takes less time than calling.

## What I built

- **A 3D razor that opens as you scroll.** I modelled a straight razor in Blender — chrome blade, black handle, brass pins, the shop's name engraved — and rendered it as 60 frames. Scroll, and the blade swings out of the handle; scroll back, and it closes. With reduced motion it simply shows open. As it opens, the headline gets sliced in two, and at the bottom of the page the razor folds shut.
- **A tool for every barber.** Scissors, clippers, a shaving brush and a brass comb, made in Blender in the same steel, black and brass. They turn as you move the mouse or scroll, and the price list shows the right one for each service.
- **Booking in four taps.** Service → barber (or "any barber") → day and time → name and phone. Taken times are crossed out, days without a free chair are greyed out, a receipt on the side keeps the total, and the confirmation adds the appointment to your calendar.
- **Book from anywhere on the page.** Tap a price or "Book with Dee" and the booking opens with that service or barber already chosen.
- **Live details.** "Open now" and the next free chair are worked out in Toronto time.

In this demo nothing is booked or sent — the shop and its barbers are fictional.

## Design

Near-black, bone and a little brass; thin type and monospaced details, like the spec sheet of a good tool. Large type that grows with the screen, and bone-coloured sections that give the black some air.
