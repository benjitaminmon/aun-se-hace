# Aún se hace — revista web

Página estática: `index.html` + carpeta `img/`. No necesita instalar nada.

## Fotos
Copia las fotos en `img/` con estos nombres (jpg). Si una no existe, se ve un marco rayado con su nombre.

| Archivo | Dónde aparece |
|---|---|
| `portada.png` | Portada (reemplazar por la portada exportada en alta resolución) |
| `rodolfo.jpg`, `rodolfo-2.jpg` | Perfil de Don Rodolfo |
| `herramienta-1.jpg` … `herramienta-6.jpg` | Herramientas (zapata, corvo, martillo, ensanchadora, parchadora, lijadora) |
| `evolucion.jpg` | La evolución del zapato |
| `modelo-1.jpg` … `modelo-7.jpg` | Tendencias 2027, en el orden del texto |

## Publicar en Vercel (link gratis *.vercel.app)
Opción A (terminal, desde esta carpeta):
```
npx vercel        # la primera vez pide iniciar sesión y crea el proyecto
npx vercel --prod # deja el link definitivo: nombre-proyecto.vercel.app
```
Opción B: subir la carpeta a un repo de GitHub y en vercel.com → Add New → Project → Import. Framework: "Other", sin build.
