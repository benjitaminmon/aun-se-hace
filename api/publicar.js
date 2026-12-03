// Función de Vercel: recibe los cambios del modo edición y los guarda en GitHub.
// Al guardarse en GitHub, Vercel vuelve a publicar la página automáticamente.
//
// Variables de entorno necesarias (Vercel → Settings → Environment Variables):
//   ADMIN_PASSWORD  contraseña que usará quien edita la revista
//   GITHUB_TOKEN    token de GitHub con permiso "Contents: Read and write" sobre el repo
//   GITHUB_REPO     ej: benjitaminmon/aun-se-hace
//   GITHUB_BRANCH   (opcional) por defecto: main

const crypto = require('crypto');

const API = 'https://api.github.com';

function mismaClave(a, b) {
  const x = crypto.createHash('sha256').update(String(a || '')).digest();
  const y = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(x, y);
}

async function gh(ruta, opciones = {}) {
  const r = await fetch(API + ruta, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'aun-se-hace-editor',
    },
  });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(datos.message || `GitHub respondió ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return datos;
}

async function crearBlob(repo, contenido, codificacion) {
  const b = await gh(`/repos/${repo}/git/blobs`, {
    method: 'POST',
    body: JSON.stringify({ content: contenido, encoding: codificacion }),
  });
  return b.sha;
}

async function publicar(repo, rama, html, imagenes, destino) {
  const htmlSha = await crearBlob(repo, html, 'utf-8');
  const archivos = [{ path: destino, sha: htmlSha }, ...imagenes];

  // Hasta 3 intentos por si otro cambio llegó al mismo tiempo
  for (let intento = 1; intento <= 3; intento++) {
    const ref = await gh(`/repos/${repo}/git/ref/heads/${rama}`);
    const commitBase = await gh(`/repos/${repo}/git/commits/${ref.object.sha}`);
    const arbol = await gh(`/repos/${repo}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: commitBase.tree.sha,
        tree: archivos.map(a => ({ path: a.path, mode: '100644', type: 'blob', sha: a.sha })),
      }),
    });
    const commit = await gh(`/repos/${repo}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({
        message: 'Edición de la revista desde la página',
        tree: arbol.sha,
        parents: [ref.object.sha],
      }),
    });
    try {
      await gh(`/repos/${repo}/git/refs/heads/${rama}`, {
        method: 'PATCH',
        body: JSON.stringify({ sha: commit.sha, force: false }),
      });
      return commit.sha;
    } catch (e) {
      if (intento === 3 || e.status !== 422) throw e;
    }
  }
}

// Páginas que se pueden editar desde el modo edición
const PAGINAS = ['index.html', 'opcion2/index.html'];

const RUTA_IMAGEN = /^img\/[a-z0-9._-]+\.(jpg|jpeg|png|webp)$/i;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

  const { ADMIN_PASSWORD, GITHUB_TOKEN, GITHUB_REPO } = process.env;
  const rama = process.env.GITHUB_BRANCH || 'main';
  if (!ADMIN_PASSWORD || !GITHUB_TOKEN || !GITHUB_REPO) {
    return res.status(500).json({ error: 'Faltan variables de entorno en Vercel (ADMIN_PASSWORD, GITHUB_TOKEN, GITHUB_REPO).' });
  }

  const cuerpo = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (!mismaClave(cuerpo.clave, ADMIN_PASSWORD)) {
    await new Promise(r => setTimeout(r, 1000)); // frena intentos al azar
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }

  try {
    if (cuerpo.accion === 'entrar') {
      return res.status(200).json({ ok: true });
    }

    if (cuerpo.accion === 'imagen') {
      if (typeof cuerpo.base64 !== 'string' || !cuerpo.base64) {
        return res.status(400).json({ error: 'Imagen vacía' });
      }
      const sha = await crearBlob(GITHUB_REPO, cuerpo.base64, 'base64');
      return res.status(200).json({ sha });
    }

    if (cuerpo.accion === 'publicar') {
      if (typeof cuerpo.html !== 'string' || !cuerpo.html.startsWith('<!DOCTYPE html>')) {
        return res.status(400).json({ error: 'El contenido no es una página válida' });
      }
      const imagenes = Array.isArray(cuerpo.imagenes) ? cuerpo.imagenes : [];
      for (const im of imagenes) {
        if (!RUTA_IMAGEN.test(im.path || '') || !/^[a-f0-9]{40}$/.test(im.sha || '')) {
          return res.status(400).json({ error: 'Imagen con datos inválidos' });
        }
      }
      const destino = PAGINAS.includes(cuerpo.pagina) ? cuerpo.pagina : 'index.html';
      const sha = await publicar(GITHUB_REPO, rama, cuerpo.html, imagenes, destino);
      return res.status(200).json({ ok: true, commit: sha });
    }

    return res.status(400).json({ error: 'Acción desconocida' });
  } catch (e) {
    const detalle = e.status === 401 || e.status === 403 || e.status === 404
      ? 'El token de GitHub no tiene acceso al repositorio (revisa GITHUB_TOKEN y GITHUB_REPO).'
      : e.message;
    return res.status(502).json({ error: detalle });
  }
};
