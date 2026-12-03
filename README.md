# ZiJun Hub (3D Room & Classic)

Personal site on GitHub Pages with two modes:
- **3D Room (`room.html`)**: Cozy night desk. Since v2.2 it is a pre-rendered artwork split into depth layers (parallax) with animated effects, drawn with three.js. Interactive objects: PC Gallery (green ring), Radio OST, Systems dock, Lumie chatbot, Tarot, Ko-fi mug, Contact phone. Landscape only on phones.
- **Classic Hub (`index.html`)**: 01 The Hub (AI ask bar) / 02 Tarot Divination beta (`tarot/`) / 03 Gallery (`post/`) / 04 Systems & Contact.

Mode switch preference is remembered via `localStorage.zj_mode`, with URL overrides `?mode=room` and `?mode=classic`.
Start with `AGENTS.md`; all notes are in `docs/`.

## Note: Blender is required for the best three.js visuals
Hand-written three.js (shapes built in code) can only look so good: it looked "basic" next to a rendered image. To reach the best visual quality with three.js
(real 3D objects, correct lighting, soft shadows, reflections, objects that look solid from every side), the scene has to be **modelled and lit in Blender**
(or a similar 3D tool) and then exported (glTF with baked lighting and textures) into three.js.
v2.2 gets the rendered look without Blender by using a pre-rendered artwork split into depth layers. A true 3D version later will need Blender.

## Training ground for indie game development
This whole GitHub is my training ground, on the way to indie game development.

- **Tarot 3D table (`tarot/table3d.html`, Tarot v0.9.5 beta)** is the first time three.js is used for a game here. It is built
  for training, and as the base for what comes next. I love making games, so let's see what I can do.
- **Repo size:** the repo may reach its maximum useful size over time (`post/` videos are the heavy part). When that happens, a
  new repo will be created and this site will link to it with a redirector. See `docs/tarot3d.md` for the size notes.
