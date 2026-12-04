# El cielo de Paula

Página para una sola persona. Es un sitio estático: no hay nada que compilar.

## Antes de publicar

1. Sube la canción a `audio/` con el nombre exacto `cancion.mp3` (en GitHub: Add file → Upload files, dentro de la carpeta `audio`).
2. En Vercel: Add New → Project → importa este repositorio. Framework: **Other**. Sin comando de build. Deploy.

## El día

- La palabra para abrir es `sol` (la pista sale en la primera pantalla).
- Abre el enlace en el teléfono de ella **con señal**, antes de salir. Espera a que abajo diga
  «Guardada en este teléfono: ya funciona sin señal.» Desde ahí funciona sin internet, con la canción.
- El teléfono no debe estar en silencio y el volumen debe estar arriba.

## Cambiar textos

Todo está en `index.html`. Busca la frase que quieres cambiar y edítala:

- La palabra: `const CLAVE='sol'`. La pista: busca `Pista:`.
- Frases de las estrellas: `const RECUERDOS`.
- Lugares: `const LUGARES`.
- La carta: busca `id="hoja"`.

Si cambias una foto, la fuente o la canción (no los textos), sube el número de `VERSION` en `sw.js`.

## Privacidad

Mantén este repositorio privado y comparte el enlace solo con ella: hay fotos de los dos y de una niña.
