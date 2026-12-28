# Computer graphics in the browser

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![WebGL2](https://img.shields.io/badge/WebGL2-990000?style=flat-square&logo=webgl&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)

Four small interactive programs, from raw shaders to a drivable 3D tank.

## Trees that grow from a formula

Lindenmayer systems: a few rewriting rules, applied again and again, grow a tree. The rules are random, so no two are alike, and the season changes the leaves.

![The same kind of tree in spring, summer, autumn and winter](docs/seasons.png)

WebGL2 with custom shaders. You control the species, iterations, branch length and angle. → [`l-system-trees/`](l-system-trees)

## A tank you can drive

![3D tank on a desert ground](docs/tank.png)

Three.js scene with textures, shadows, headlights and movement with inertia. Drive with <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, turn the turret with the arrows and switch the lights on with <kbd>L</kbd>. → [`tank/`](tank)

## And two more

- [`mandelbrot/`](mandelbrot): the Mandelbrot set painted on a texture.
- [`2d-transforms/`](2d-transforms): rotate, scale and move a shape with matrices in the vertex shader.

## Run it

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/l-system-trees/> or <http://localhost:8000/tank/>. The interface is in Spanish.

## Credits

Graphics Programming course, University of Valladolid, 2024/25. The tank starts from an example in *Learning Three.js* by Jos Dirksen. Third-party code: [glMatrix](https://glmatrix.net), Three.js, dat.GUI and the WebGL helpers in `mandelbrot/Common`. Textures belong to their authors.

---

**Pablo de Arriba Mendizábal** · [LinkedIn](https://www.linkedin.com/in/pdearribamendizabal) · [More projects](https://github.com/pdearribamendizabal)
