# fotky.ohlasy.info, Immich
resource "bunnynet_dns_record" "fotky" {
  zone  = 1150667 # ohlasy.info
  name  = "fotky"
  type  = "A"
  value = "46.224.118.170"
  ttl   = 300
}
