locals {
  boskovice_social_dns_zone = 1151010
}

//
// Media Storage
//

# Caching CDN in front of our Mastodon media bucket hosted on Hetzner
resource "bunnynet_pullzone" "mastodon-media" {
  name                  = "mastodon-media"
  cache_stale           = ["offline", "updating"]
  safehop_enabled       = true
  safehop_retry_count   = 2
  safehop_retry_delay   = 1
  use_background_update = true

  origin {
    type = "OriginUrl"
    url  = "https://nbg1.your-objectstorage.com/boskovice-social-media"
  }

  routing {
    zones = ["EU", "US"]
  }
}

# Custom host name for the CDN above
resource "bunnynet_pullzone_hostname" "media-boskovice-social" {
  force_ssl   = false
  name        = "media.boskovice.social"
  pullzone    = 6060469
  tls_enabled = true
}

# DNS: media.boskovice.social
resource "bunnynet_dns_record" "boskovice_social_media" {
  zone  = local.boskovice_social_dns_zone
  name  = "media"
  type  = "CNAME"
  value = "mastodon-media.b-cdn.net"
  ttl   = 60
}

//
// Other DNS Records
//

resource "bunnynet_dns_record" "boskovice_social_apex" {
  zone  = local.boskovice_social_dns_zone
  name  = ""
  type  = "A"
  value = "162.55.223.166"
  ttl   = 300
}

resource "bunnynet_dns_record" "boskovice_social_caa_google" {
  zone  = local.boskovice_social_dns_zone
  name  = ""
  type  = "CAA"
  value = "pki.goog"
  tag   = "issue"
  flags = 0
  ttl   = 60
}

resource "bunnynet_dns_record" "boskovice_social_caa_sectigo" {
  zone  = local.boskovice_social_dns_zone
  name  = ""
  type  = "CAA"
  value = "sectigo.com"
  tag   = "issue"
  flags = 0
  ttl   = 60
}

resource "bunnynet_dns_record" "boskovice_social_caa_letsencrypt" {
  zone  = local.boskovice_social_dns_zone
  name  = ""
  type  = "CAA"
  value = "letsencrypt.org"
  tag   = "issue"
  flags = 0
  ttl   = 60
}

resource "bunnynet_dns_record" "boskovice_social_mx_primary" {
  zone     = local.boskovice_social_dns_zone
  name     = ""
  type     = "MX"
  value    = "in1-smtp.messagingengine.com"
  priority = 10
  ttl      = 60
}

resource "bunnynet_dns_record" "boskovice_social_mx_secondary" {
  zone     = local.boskovice_social_dns_zone
  name     = ""
  type     = "MX"
  value    = "in2-smtp.messagingengine.com"
  priority = 20
  ttl      = 60
}

resource "bunnynet_dns_record" "boskovice_social_spf" {
  zone  = local.boskovice_social_dns_zone
  name  = ""
  type  = "TXT"
  value = "v=spf1 include:spf.messagingengine.com ?all"
  ttl   = 60
}

resource "bunnynet_dns_record" "boskovice_social_dkim_fm1" {
  zone  = local.boskovice_social_dns_zone
  name  = "fm1._domainkey"
  type  = "CNAME"
  value = "fm1.boskovice.social.dkim.fmhosted.com"
  ttl   = 60
}

resource "bunnynet_dns_record" "boskovice_social_dkim_fm2" {
  zone  = local.boskovice_social_dns_zone
  name  = "fm2._domainkey"
  type  = "CNAME"
  value = "fm2.boskovice.social.dkim.fmhosted.com"
  ttl   = 60
}

resource "bunnynet_dns_record" "boskovice_social_dkim_fm3" {
  zone  = local.boskovice_social_dns_zone
  name  = "fm3._domainkey"
  type  = "CNAME"
  value = "fm3.boskovice.social.dkim.fmhosted.com"
  ttl   = 60
}
