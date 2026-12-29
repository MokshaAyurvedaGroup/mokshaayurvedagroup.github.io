# Moksha Group website

Static, informational first draft for Moksha Group: Moksha Villa, Moksha Paradise, Echo Moksha and Moksha Verde. All pages, images and scripts are self-contained. No package installation is required.

Planned domain: **www.mokshaayurvedagroup.com**. See [DNS.md](DNS.md) for the DNS handoff.

## Pages

- `/`: group landing page and property selector.
- `/villa/`, `/paradise/`, `/echo/`: Ayurvedic-treatment and extended-stay inquiry pages.
- `/verde/`: established nature/tea-retreat site, with event inquiries only here.

The three new property sites use clearly labeled illustrative placeholders pending verified property photographs and approved clinical details. No credentials, treatment outcomes, specific programs, rates or availability are invented.

## Local preview

```sh
python3 -m http.server 8766 --bind 127.0.0.1
```

Visit `http://127.0.0.1:8766/`. Files also work directly from disk.

## Editing and publishing

- `content/properties.json`: property-specific copy and logo mapping for Villa, Paradise and Echo.
- `scripts/build.py`: shared templates and group home. Regenerates pages without network calls.
- `shared/group.css` and `shared/site.js`: layout and local inquiry behavior.
- `shared/booking-config.js`: disabled lodging-widget settings for each new property.
- `verde/`: self-contained copy of the existing Verde site, with group return links.

```sh
python3 scripts/build.py
python3 scripts/export_site.py
python3 scripts/check_site.py _site
```

The export includes only public web resources. Internal documentation, machine paths, source scripts and local scratch files are excluded from the served artifact. The build does not require the original sibling Verde folder. `python3 scripts/build.py --sync-verde` is an optional local operation for refreshing from that original source when it is available; it never edits that source.

Push changes to `main` to run the Pages workflow. The workflow generates, exports and validates the site before deployment. Repository Settings → Pages uses **GitHub Actions**. The custom domain is configured in Pages settings; Actions deployments do not require a source `CNAME` file.

## Inquiry-only draft

Forms review and download a local draft. They do not send data, check inventory, confirm a reservation, collect payment or perform clinical assessment. No browser storage or analytics is used. The Content Security Policy blocks remote connections. Visitors are asked to keep medical history and other sensitive clinical details out of these drafts.

Lodgify settings remain disabled and blank. Any later integration must retain **Inquiry Only** in the actual provider account for every exposed property. A local configuration flag cannot enforce a remote account's settings. Clinical consultation/referral processes need a separately approved channel.

GitHub Pages restricts online-business and commerce-focused hosting. Reassess the hosting arrangement before adding operational lead collection, booking or other commercial transaction services; this release retains the informational draft and disconnected inquiry previews. [GitHub Pages usage limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Verification

The local group draft passed 87 browser checks and static checks of its local resources. The publication workflow also validates the exported artifact. This does not establish clinical accuracy, provider account eligibility, inquiry delivery or production payment readiness. Approved property/clinic details and actual property media remain to supply.
