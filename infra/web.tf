// The storage zone for our statically deployed website version
resource "bunnynet_storage_zone" "web" {
  custom_404_file_path = "/deploys/36ace80749db/404.html"
  name                 = "sites-ohlasy-web-a0z80d"
  region               = "DE"
  replication_regions  = ["SE"]
  rewrite_404_to_200   = false
  type                 = "Standard"
  zone_tier            = "Standard"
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
