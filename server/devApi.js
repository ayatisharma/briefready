// Local development only: lets `npm run dev` serve the files in api/, as Vercel does online.
const ROUTES = ['extract', 'reply', 'health']

export default function devApi() {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?')[0]
        if (!path.startsWith('/api/')) return next()
        try {
          const name = path.slice(5)
          if (!ROUTES.includes(name)) return void res.writeHead(404).end('Not found')
          const route = await server.ssrLoadModule(`/api/${name}.js`)
          const handler = route[req.method]
          if (!handler) return void res.writeHead(405).end('Method not allowed')
          const chunks = []
          let size = 0
          for await (const chunk of req) {
            size += chunk.length
            if (size > 1e6) return void res.writeHead(413).end('Too large')
            chunks.push(chunk)
          }
          const response = await handler(
            new Request(`http://localhost${req.url}`, {
              method: req.method,
              headers: req.headers['content-type'] ? { 'content-type': req.headers['content-type'] } : {},
              body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
            }),
          )
          res.writeHead(response.status, Object.fromEntries(response.headers))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          console.error(error)
          res.writeHead(500).end('Server error')
        }
      })
    },
  }
}
