// The storage zone for our statically deployed website version
resource "bunnynet_storage_zone" "web" {
  custom_404_file_path = "/deploys/36ace80749db/404.html"
  name                 = "sites-ohlasy-web-a0z80d"
  region               = "DE"
  replication_regions  = ["SE"]
  rewrite_404_to_200   = false
  type                 = "Standard"
  zone_tier            = "Standard"

  lifecycle {
    ignore_changes = [custom_404_file_path]
  }
}

// The CDN for the storage above
resource "bunnynet_pullzone" "web" {
  name                          = "sites-ohlasy-web-a0z80d"
  cache_chunked                 = true
  cache_expiration_time         = 2592000
  cache_expiration_time_browser = 0
  originshield_zone             = "FR"
  tls_level                     = "ModernOnly"
  tls_support                   = []

  origin {
    storagezone = 2160405
    type        = "StorageZone"
  }

  routing {}
}

//
// DNS Records
//

locals {
  web_dns_zone = 1150667 # ohlasy.info
}

resource "bunnynet_dns_record" "web_apex" {
  zone  = local.web_dns_zone
  name  = ""
  type  = "A"
  value = "216.150.1.1"
  ttl   = 300
}

resource "bunnynet_dns_record" "web_www" {
  zone  = local.web_dns_zone
  name  = "www"
  type  = "CNAME"
  value = "0a6e0d1a1fb27ab1.vercel-dns-016.com"
  ttl   = 300
}

resource "bunnynet_dns_record" "google_site_verification" {
  zone  = local.web_dns_zone
  name  = ""
  type  = "TXT"
  value = "google-site-verification=PgAoSyHpGcMP8-Dd8glLopr-PlTuOeqmjK8kSf6CMc0"
  ttl   = 300
}

# static.ohlasy.info, will be deleted soon
resource "bunnynet_dns_record" "static" {
  zone  = local.web_dns_zone
  name  = "static"
  type  = "CNAME"
  value = "sites-ohlasy-web-a0z80d.b-cdn.net"
  ttl   = 300
}

//
// Redirects
//

resource "bunnynet_pullzone_edgerule" "fundraising_shortcuts" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Redirect /darujte and /darujme to Darujme.cz"
  priority    = 7

  actions = [
    {
      type       = "Redirect"
      parameter1 = "https://www.darujme.cz/darovat/1213575"
      parameter2 = "302"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns = [
        "pattern:^https?://[^/]+/darujte/?$",
        "pattern:^https?://[^/]+/darujme/?$",
      ]
      parameter1 = null
      parameter2 = null
    }
  ]
}

resource "bunnynet_pullzone_edgerule" "legacy_podcast_homepage" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Redirect /podcast.html and /podcast to /podcasty"
  priority    = 8

  actions = [
    {
      type       = "Redirect"
      parameter1 = "https://%%{RequestHeaders.Host}/podcasty"
      parameter2 = "308"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns = [
        "pattern:^https?://[^/]+/podcast%.html$",
        "pattern:^https?://[^/]+/podcast/?$",
      ]
      parameter1 = null
      parameter2 = null
    }
  ]
}

resource "bunnynet_pullzone_edgerule" "elections_shortcut" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Redirect /volby to /volby/2026"
  priority    = 9

  actions = [
    {
      type       = "Redirect"
      parameter1 = "https://%%{RequestHeaders.Host}/volby/2026"
      parameter2 = "302"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns   = ["pattern:^https?://[^/]+/volby/?$"]
      parameter1 = null
      parameter2 = null
    }
  ]
}

resource "bunnynet_pullzone_edgerule" "newsletter_shortcut" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Redirect /newsletter to newsletter.ohlasy.info"
  priority    = 10

  actions = [
    {
      type       = "Redirect"
      parameter1 = "https://newsletter.ohlasy.info"
      parameter2 = "302"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns   = ["pattern:^https?://[^/]+/newsletter/?$"]
      parameter1 = null
      parameter2 = null
    }
  ]
}

resource "bunnynet_pullzone_edgerule" "article_archive_year" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Redirect /clanky/<year> to the archive year filter"
  priority    = 11

  actions = [
    {
      type       = "Redirect"
      parameter1 = "https://%%{RequestHeaders.Host}/clanky?rok=%%{Path.1}"
      parameter2 = "302"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns   = ["pattern:^https?://[^/]+/clanky/%d%d%d%d/?$"]
      parameter1 = null
      parameter2 = null
    }
  ]
}

resource "bunnynet_pullzone_edgerule" "legacy_ohlasy_podcast_feed" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Redirect /podcast.xml and /podcast/feed.xml to /podcasty/ohlasy/feed"
  priority    = 13

  actions = [
    {
      type       = "Redirect"
      parameter1 = "https://%%{RequestHeaders.Host}/podcasty/ohlasy/feed"
      parameter2 = "301"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns = [
        "pattern:^https?://[^/]+/podcast%.xml$",
        "pattern:^https?://[^/]+/podcast/feed%.xml$",
      ]
      parameter1 = null
      parameter2 = null
    }
  ]
}

resource "bunnynet_pullzone_edgerule" "legacy_hrebenovka_podcast_feed" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Redirect /podcast/hrebenovka.xml to /podcasty/hrebenovka/feed"
  priority    = 14

  actions = [
    {
      type       = "Redirect"
      parameter1 = "https://%%{RequestHeaders.Host}/podcasty/hrebenovka/feed"
      parameter2 = "301"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns   = ["pattern:^https?://[^/]+/podcast/hrebenovka%.xml$"]
      parameter1 = null
      parameter2 = null
    }
  ]
}

//
// Custom Content Types
//

resource "bunnynet_pullzone_edgerule" "rss_content_type" {
  enabled     = true
  pullzone    = bunnynet_pullzone.web.id
  description = "Serve RSS and podcast feeds as application/rss+xml"
  priority    = 12

  actions = [
    {
      type       = "SetResponseHeader"
      parameter1 = "Content-Type"
      parameter2 = "application/rss+xml"
      parameter3 = null
    }
  ]

  match_type = "MatchAny"
  triggers = [
    {
      type       = "Url"
      match_type = "MatchAny"
      patterns = [
        "pattern:^https?://[^/]+/feed%.xml$",
        "pattern:^https?://[^/]+/podcasty/ohlasy/feed$",
        "pattern:^https?://[^/]+/podcasty/hrebenovka/feed$",
      ]
      parameter1 = null
      parameter2 = null
    }
  ]
}
