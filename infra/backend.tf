// TODO: Import related Magic Container and CDN

resource "bunnynet_dns_record" "backend_api" {
  zone  = 1150667 # ohlasy.info
  name  = "api"
  type  = "CNAME"
  value = "mc-g1m6mpuq3y.b-cdn.net"
  ttl   = 300
}
