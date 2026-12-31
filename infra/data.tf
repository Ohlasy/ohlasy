# CDN in front of the data bucket hosted on Hetzner
resource "bunnynet_pullzone" "ohlasy-data" {
  name                  = "ohlasy-data"
  block_post_requests   = true
  block_root_path       = true
  cache_stale           = ["offline", "updating"]
  tls_level             = "ModernOnly"
  tls_support           = []
  use_background_update = true

  origin {
    type = "OriginUrl"
    url  = "https://nbg1.your-objectstorage.com/ohlasy-data"
  }

  routing {
    zones = ["EU", "US"]
  }
}

# Custom host name
resource "bunnynet_pullzone_hostname" "ohlasy-data" {
  pullzone    = bunnynet_pullzone.ohlasy-data.id
  name        = "data.ohlasy.info"
  tls_enabled = true
  force_ssl   = false
}

# DNS: data.ohlasy.info
resource "bunnynet_dns_record" "data" {
  zone  = 1150667 # ohlasy.info
  name  = "data"
  type  = "CNAME"
  value = "ohlasy-data.b-cdn.net"
  ttl   = 300
}
