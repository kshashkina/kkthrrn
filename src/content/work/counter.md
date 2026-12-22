---
title: Counter
order: 8
home: false
kind: Web app · Dashboard
category: app
year: 2026
line: The owner's side of a café ordering site — live orders, menu and today's numbers, in one calm screen.
fact: Live orders for the café
role: Design & development, solo
stack: Vite · React · TypeScript
concept: true
demo: /demos/counter/
url: kkthrrn.space/demos/counter
preview: /previews/counter-d.webp
previewMobile: /previews/counter-m.webp
stats:
  - { value: "3", label: "steps: accept, ready, handed over" }
  - { value: "14", label: items you can price or pause }
  - { value: "1 tap", label: to pause new orders }
  - { value: "390px", label: works on the counter phone }
next: steady-hand
---

## The task

A café's own ordering site is only half the job. Someone behind the counter has to see orders the second they arrive, know what's late and switch off the croissants when they sell out — without a tablet full of apps. Counter is that screen for [Morning Grain](/work/morning-grain/), the café ordering demo.

## What I built

- **Live orders.** New → Preparing → Ready, one big button per step. Pickup and delivery, notes, address, time to have it ready; late orders turn red.
- **Never miss one.** New orders slide in with a notification and a count in the browser tab. Picked up the wrong one? Undo.
- **Control the rush.** Set the prep time, or pause new orders with one switch.
- **Menu in seconds.** Change a price or mark an item sold out — it stops appearing in new orders.
- **Today at a glance.** Sales, orders, average order, orders by hour, bestsellers, pickup vs delivery — and how much the café kept by not paying a delivery app 30%.

In this demo orders are simulated: a new one arrives every half a minute, nothing is sent or charged.

## Design

The same look as Morning Grain — cobalt, butter yellow, a heavy grotesk — so the café's site and its back office feel like one product. Big type and big buttons, because it's used standing up, in a hurry.
