locals {
  email_dns_zone = 1150667 # ohlasy.info
}

resource "bunnynet_dns_record" "dkim_fm1" {
  zone  = local.email_dns_zone
  name  = "fm1._domainkey"
  type  = "CNAME"
  value = "fm1.ohlasy.info.dkim.fmhosted.com"
  ttl   = 300
}

resource "bunnynet_dns_record" "dkim_fm2" {
  zone  = local.email_dns_zone
  name  = "fm2._domainkey"
  type  = "CNAME"
  value = "fm2.ohlasy.info.dkim.fmhosted.com"
  ttl   = 300
}

resource "bunnynet_dns_record" "dkim_fm3" {
  zone  = local.email_dns_zone
  name  = "fm3._domainkey"
  type  = "CNAME"
  value = "fm3.ohlasy.info.dkim.fmhosted.com"
  ttl   = 300
}

resource "bunnynet_dns_record" "newsletter" {
  zone  = local.email_dns_zone
  name  = "newsletter"
  type  = "CNAME"
  value = "target.substack-custom-domains.com"
  ttl   = 300
}

resource "bunnynet_dns_record" "spf" {
  zone  = local.email_dns_zone
  name  = ""
  type  = "TXT"
  value = "v=spf1 include:sparkpostmail.com include:spf.messagingengine.com ?all"
  ttl   = 300
}

resource "bunnynet_dns_record" "mx_primary" {
  zone     = local.email_dns_zone
  name     = ""
  type     = "MX"
  value    = "in1-smtp.messagingengine.com"
  ttl      = 300
  priority = 10
}

resource "bunnynet_dns_record" "mx_secondary" {
  zone     = local.email_dns_zone
  name     = ""
  type     = "MX"
  value    = "in2-smtp.messagingengine.com"
  ttl      = 300
  priority = 20
}
