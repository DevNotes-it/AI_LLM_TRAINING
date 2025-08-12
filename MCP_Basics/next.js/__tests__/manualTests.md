# Manual Test Commands

Run these against a running dev server (Next.js) at <http://localhost:3000>.

Optional helper:

```bash
export BASE=http://localhost:3000
```

If not set, replace $BASE with the full URL.

## Geocode Endpoint

### Success (Markdown Conversion)

```bash
curl -s -X POST $BASE/api/geocode \
  -H 'Content-Type: application/json' \
  -d '{"city":"Berlin","country":"Germany"}' | jq
```

### Invalid Characters

```bash
curl -s -X POST $BASE/api/geocode \
  -H 'Content-Type: application/json' \
  -d '{"city":"Ber!lin","country":"Germany"}' | jq
```

### Missing Field (country)

```bash
curl -s -X POST $BASE/api/geocode \
  -H 'Content-Type: application/json' \
  -d '{"city":"Berlin"}' | jq
```

### Malformed JSON

```bash
curl -s -X POST $BASE/api/geocode -H 'Content-Type: application/json' --data-binary '{"city":"Berlin",'
```

## Cloud Cover Endpoint

### Success (nearest hour)

```bash
curl -s -X POST $BASE/api/cloud-cover \
  -H 'Content-Type: application/json' \
  -d '{"latitude":52.52,"longitude":13.41}' | jq
```

### With Specific Datetime

```bash
curl -s -X POST $BASE/api/cloud-cover \
  -H 'Content-Type: application/json' \
  -d '{"latitude":52.52,"longitude":13.41,"datetime":"2025-08-12T10:00:00Z"}' | jq
```

### Invalid Latitude

```bash
curl -s -X POST $BASE/api/cloud-cover \
  -H 'Content-Type: application/json' \
  -d '{"latitude":123,"longitude":13.41}' | jq
```

### Bad Datetime Format

```bash
curl -s -X POST $BASE/api/cloud-cover \
  -H 'Content-Type: application/json' \
  -d '{"latitude":52.52,"longitude":13.41,"datetime":"2025/08/12 10:00"}' | jq
```

## Markdown to HTML Endpoint

### Success

```bash
curl -s -X POST $BASE/api/md-to-html \
  -H 'Content-Type: application/json' \
  -d '{"markdown":"# Title\\n\\nSome *markdown* text."}' | jq
```

### Oversized Markdown (simulate)

```bash
perl -e 'print "A" x 21000' > /tmp/large.md
curl -s -X POST $BASE/api/md-to-html \
  -H 'Content-Type: application/json' \
  --data-binary @<(printf '{"markdown":"%s"}' "$(sed 's/"/\\"/g' /tmp/large.md)") | jq
```

### Empty Markdown

```bash
curl -s -X POST $BASE/api/md-to-html \
  -H 'Content-Type: application/json' \
  -d '{"markdown":""}' | jq
```

## HTTP Status Check Only

```bash
curl -o /dev/null -w '%{http_code}\\n' -s -X POST $BASE/api/geocode \
  -H 'Content-Type: application/json' \
  -d '{"city":"Ber!lin","country":"Germany"}'
```

## Notes

- All responses include a meta.requestId for correlation.
- Validation failures return status 400 or 422 with error.code = VALIDATION.
- Upstream failures return error.code = UPSTREAM / RATE_LIMIT.
