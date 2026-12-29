# DNS for www.mokshaayurvedagroup.com

Repository: [MokshaAyurvedaGroup/mokshaayurvedagroup.github.io](https://github.com/MokshaAyurvedaGroup/mokshaayurvedagroup.github.io).

## Required record

At your DNS provider, set:

| Type | Name / Host | Value / Target |
| --- | --- | --- |
| CNAME | `www` | `mokshaayurvedagroup.github.io` |

Use the hostname only: no scheme, repository name or path. Replace conflicting records for `www`; leave email/MX records alone. Configure the custom domain in repository Settings → Pages before pointing DNS at it. [GitHub custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Optional bare-domain redirect

To also send `mokshaayurvedagroup.com` to the canonical `www` site, replace its website A record with these four records:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

GitHub handles the apex-to-www redirect when both are configured correctly. Avoid wildcard DNS. Existing apex hosting will be replaced by this optional change. [GitHub DNS records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Verify and finish HTTPS

In organization Settings → Pages, add `mokshaayurvedagroup.com` under verified domains and create the TXT record GitHub supplies. Its verification value must come from GitHub; keep the TXT record after verification. [Domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).

After DNS resolves, check repository Settings → Pages for the certificate, then enable **Enforce HTTPS** when available. Certificate provisioning starts after a successful DNS check. [GitHub HTTPS instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

```sh
dig +short CNAME www.mokshaayurvedagroup.com
dig +short A mokshaayurvedagroup.com
```

DNS and certificate work may take time. The custom domain is not considered live until its DNS and HTTPS checks pass.
