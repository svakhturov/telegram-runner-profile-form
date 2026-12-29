# Runner profile form

A form for a runner's profile that opens inside Telegram: race, running days, limit for hard
running and weak spots. It is one static page, served by GitHub Pages.

A bot passes the current values after the `#` in the address, which isn't sent to GitHub, and
Telegram takes the answers back to the bot. Telegram's script, which the page loads, keeps those
values in the browser's session storage, on the runner's own device.
