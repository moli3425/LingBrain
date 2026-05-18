import http from 'node:http'
import https from 'node:https'

const HOST = '127.0.0.1'
const PORT = Number(process.env.DASHSCOPE_RELAY_PORT || 8787)
const TARGET = 'dashscope.aliyuncs.com'

const server = http.createServer((clientReq, clientRes) => {
  const upstreamPath = clientReq.url || '/'
  const headers = { ...clientReq.headers, host: TARGET }
  delete headers['proxy-connection']
  delete headers['connection']

  const upstream = https.request(
    {
      hostname: TARGET,
      port: 443,
      method: clientReq.method,
      path: upstreamPath,
      headers,
    },
    (upstreamRes) => {
      clientRes.writeHead(upstreamRes.statusCode || 502, upstreamRes.headers)
      upstreamRes.pipe(clientRes)
    },
  )

  upstream.setTimeout(120_000, () => upstream.destroy(new Error('upstream timeout')))
  upstream.on('error', (error) => {
    if (!clientRes.headersSent) {
      clientRes.writeHead(502, { 'content-type': 'application/json; charset=utf-8' })
    }
    clientRes.end(JSON.stringify({ error: { message: error.message, type: 'relay_error' } }))
  })

  clientReq.pipe(upstream)
})

server.listen(PORT, HOST, () => {
  console.log(`DashScope relay listening on http://${HOST}:${PORT}`)
})
