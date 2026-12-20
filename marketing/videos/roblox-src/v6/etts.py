import ssl, sys, asyncio, os
import edge_tts.network as n, edge_tts.communicate as c
ctx = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
n.SSL_CTX = ctx; c.SSL_CTX = ctx
import edge_tts
async def go(text, out, voice, rate, pitch):
    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=os.environ.get('HTTPS_PROXY')).save(out)
if __name__=='__main__':
    asyncio.run(go(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]))
