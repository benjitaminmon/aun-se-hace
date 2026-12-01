# Aún se hace — revista web

Página estática: `index.html` + carpeta `img/`. No necesita instalar nada.

## Cómo editar (para quien edita la revista)
1. Abre `https://aun-se-hace.vercel.app/?editar` en un computador y escribe la contraseña.
2. Edita directo sobre la revista:
   - **Textos:** clic sobre cualquier texto y escribe. Al pegar, se pega como texto simple.
   - **Fotos:** clic sobre una foto (o la portada) y elige una imagen del computador. Se achica sola.
   - **Bloques** (párrafos, fotos, herramientas, modelos, pasos, ítems del índice): pasa el mouse encima y usa ↑ ↓ (mover), ⧉ (duplicar), ✕ (borrar).
   - **Páginas:** arriba a la derecha de cada página están sus botones ↑ ↓ ⧉ ✕. Los números de página se actualizan solos.
3. Presiona **Publicar cambios**. En 1 o 2 minutos se ve en `https://aun-se-hace.vercel.app`.

Si cierras la pestaña sin publicar, al volver a `?editar` en el mismo navegador te ofrece recuperar los cambios.
**Descargar copia** guarda un respaldo del `index.html` en tu computador (opcional).

## Configuración (solo el dueño del proyecto, una vez)
En Vercel → proyecto → Settings → Environment Variables (entorno Production):

| Variable | Valor |
|---|---|
| `ADMIN_PASSWORD` | la contraseña para editar |
| `GITHUB_TOKEN` | token fine-grained de GitHub, solo para este repo, permiso *Contents: Read and write* |
| `GITHUB_REPO` | `benjitaminmon/aun-se-hace` |

Después de crear o cambiar variables hay que volver a publicar (un `git push` o Redeploy en Vercel).
Para cambiar la contraseña basta con editar `ADMIN_PASSWORD` y hacer Redeploy.
