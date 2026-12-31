# fotky.ohlasy.info, Immich
resource "bunnynet_dns_record" "fotky" {
  zone  = 1150667 # ohlasy.info
  name  = "fotky"
  type  = "A"
  value = "46.224.118.170"
  ttl   = 300
}

# data.ohlasy.info, TBD: move to Bunny
resource "bunnynet_dns_record" "data" {
  zone  = 1150667 # ohlasy.info
  name  = "data"
  type  = "CNAME"
  value = "e40093f2106639b3.vercel-dns-016.com"
  ttl   = 300
}
