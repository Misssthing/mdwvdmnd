# Privacyverklaring (korte versie)

- We slaan geen ruwe IP-adressen op; alleen een salted hash voor rate limiting.
- Foto's worden gecomprimeerd en opgeslagen in een private bucket; we delen alleen signed URLs voor goedgekeurde nominaties.
- E-mailadressen van inzenders zijn niet publiek en worden alleen gebruikt voor opvolging en moderatie.
- Verwijderverzoeken worden geregistreerd in de `removal_requests` tabel en behandeld door admins/mods.
- Logica voor rate limiting, keyword filtering en audit trails staat in server actions; er is geen client-side PII opslag buiten het submitmoment.
