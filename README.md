# Pokédex · Stefany

Pokédex de los 151 Pokémon de Kanto, hecha con **React 19, React Router 7, Tailwind CSS 4 y Vite**, consumiendo la [PokéAPI](https://pokeapi.co).

Tarea: *Screen Shot, Diseño de Detalle de Pokedex Propio* — React JS SPA pegado a un REST API (UNICAH).

## Diseño propio de la vista de detalle

- Encabezado con degradado según el tipo del Pokémon, ilustración oficial grande flotando y Pokébola girando de fondo.
- Nombre, categoría y descripción en español (de `pokemon-species`).
- Botón para ver la versión **shiny** y para **escuchar el grito**.
- Datos rápidos: altura, peso, experiencia base y probabilidad de captura.
- Barras de **estadísticas base** animadas, con color según el valor, y el total.
- **Habilidades** con su descripción en español (habilidad oculta marcada).
- **Línea evolutiva** con nivel u objeto de evolución, enlazada a cada ficha.
- **Movimientos** ordenados por nivel, con opción de ver todos.
- Navegación al Pokémon anterior/siguiente.
- Estilo glassmorphism, animaciones suaves y diseño responsivo (celular, tableta y escritorio).

## Ejecutar

```bash
npm install
npm run dev
```

## Publicar

Al hacer push a `main`, el workflow `.github/workflows/publicar_a_gp.yml` compila y publica en GitHub Pages
(en el repositorio: *Settings → Pages → Source: GitHub Actions*). Se usa `base: './'` y `HashRouter`,
así las rutas (`/#/pokemon/pikachu`) funcionan en GitHub Pages sin errores 404.
