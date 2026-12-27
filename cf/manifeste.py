# Liste les fichiers de public/ pour l'envoi vers Cloudflare : chemin -> [empreinte sur 32 caractères, taille, type].
import hashlib,os,json,mimetypes
for t,e in(('font/woff2','.woff2'),('image/webp','.webp'),('model/gltf-binary','.glb'),('application/manifest+json','.webmanifest'),('text/javascript','.js')):mimetypes.add_type(t,e)
M={}
for d,_,fs in os.walk('public'):
    for f in fs:
        p=os.path.join(d,f);b=open(p,'rb').read();t=mimetypes.guess_type(p)[0] or 'application/octet-stream'
        if t.startswith('text/') or t.endswith(('json','xml')):t+='; charset=utf-8'
        M['/'+os.path.relpath(p,'public')]=[hashlib.sha256(b+f.encode()).hexdigest()[:32],len(b),t]
json.dump(dict(sorted(M.items())),open('cf/manifeste.json','w'),indent=0);print(len(M))
