// Funcionalidad Javascript 
// Funciones generales de webgl
/** *************************************
   VARIABLES GLOBALES
*****************************************/
var canvas=null; // variable que identifica el canvas donde se pinta
var gl =null; // variable contexto webgl2 de la aplicación

var vertexShader,fragmentShader, glProgram;

// --- L-System Configurations ---
const grammars = [
  {
    axiom: "X",
    rules: {
      "X": [
        { probability: 0.5, result: "F[+F[+X][-F]][-XF[+]X[-]] -[&[&FX][^FX]][^FXF[&X][^F]]" },
        { probability: 0.5, result: "F[+F[+X][-F]][-XF[+]X[-]] -[&[&FX][^F]][^F[&X][^FX]]" }
      ],
      "F": "FF"
    },
    iterations: 4,
    length: 0.03,
    angle: 25 * Math.PI / 180
  },
  {
    axiom: "X",
    rules: {
      "X": [
        { probability: 0.5, result: "F[+X][-X][&X][^X]F[+X][-X][&X][^X]F[+X][-X]FX" },
        { probability: 0.5, result: "F[+X][-X][&X]F[^X]F[+X][-X]FX" }
      ],
      "F": "FF"
    },
    iterations: 5,
    length: 0.02,
    angle: 25 * Math.PI / 180
  }
];

let currentGrammarIndex = 0;

function switchGrammar(index) {
  currentGrammarIndex = index;
  const grammar = grammars[currentGrammarIndex];
  const length = parseFloat(document.getElementById("lengthInput").value);
  const iterationsInput = document.getElementById("iterationsInput");
  const angleInput = document.getElementById("angleInput");

  // Set random values initially
  if (!iterationsInput.dataset.initialized) {
    iterationsInput.value = Math.floor(Math.random() * 3) + 3;
    iterationsInput.dataset.initialized = true;
  }
  if (!angleInput.dataset.initialized) {
    angleInput.value = (Math.random() * 10 + 20).toFixed(2);
    angleInput.dataset.initialized = true;
  }

  const iterations = parseInt(iterationsInput.value);
  const angle = parseFloat(angleInput.value) * Math.PI / 180;
  const sentence = generateLSystem(grammar.axiom, grammar.rules, iterations);
  const { vertices, colores } = interpretLSystem3D(sentence, length, angle);
  initBuffers(vertices, colores);
  setSeasonBackground();
  drawScene(vertices);
  animation(vertices);
}

function setSeasonBackground() {
  const backgroundColor = [0.53, 0.81, 0.92, 1.0];
  gl.clearColor(...backgroundColor);
}

// Generar el L-System
function generateLSystem(axiom, rules, iterations) {
  let current = axiom;
  for (let i = 0; i < iterations; i++) {
    let next = "";
    for (let char of current) {
      if (Array.isArray(rules[char])) {
        next += applyStochasticRule(rules[char]);
      } else {
        next += rules[char] || char;
      }
    }
    current = next;
  }
  return current;
}

function applyStochasticRule(rules) {
  const rand = Math.random();
  let sum = 0;
  for (let rule of rules) {
    sum += rule.probability;
    if (rand <= sum) {
      return rule.result;
    }
  }
  return rules[rules.length - 1].result;
}

// Interpretar la cadena y convertirla a segmentos
function interpretLSystem3D(axiom, length, angle) {
  const stack = [];
  const vertices = [];
  const colores = [];
  let x = 0, y = -0.9, z = 0; // Inicia en la base del canvas
  let currentAngleX = Math.PI / 2; // Orientado hacia arriba (eje Y positivo)
  let currentAngleY = 0;
  let currentAngleZ = 0;

  vertices.push(x, y, z); // Punto de inicio
  colores.push(0.55, 0.27, 0.07); // Color marrón para ramas

  let isTrunk = true; 
  let depth = 0;

  const season = document.getElementById("seasonSelect").value;
  let leafColor;

  for (let char of axiom) {
    switch (char) {
      case "F":
        x += length * Math.cos(currentAngleX) * Math.cos(currentAngleY);
        y += length * Math.sin(currentAngleX);
        z += length * Math.cos(currentAngleX) * Math.sin(currentAngleY);
        vertices.push(x, y, z);
        if (isTrunk) {
          colores.push(0.55, 0.27, 0.07);
        } else if (depth > 2) { 
          colores.push(0.0, 0.6, 0.2); 
        } else {
          colores.push(0.55, 0.27, 0.07); 
        }
        break;
      case "X":
        isTrunk = false; 
        for (let i = 0; i < 3; i++) {
          const leafAngleX = currentAngleX + (Math.random() - 0.5) * angle;
          const leafAngleY = currentAngleY + (Math.random() - 0.5) * angle;
          const leafX = x + length * Math.cos(leafAngleX) * Math.cos(leafAngleY);
          const leafY = y + length * Math.sin(leafAngleX);
          const leafZ = z + length * Math.cos(leafAngleX) * Math.sin(leafAngleY);
          vertices.push(leafX, leafY, leafZ);

          switch (season) {
            case "spring":
              leafColor = [0.0, 0.6, 0.2]; 
              break;
            case "summer":
              leafColor = [0.0, 0.8, 0.4];
              break;
            case "autumn":
              const autumnColors = [
                { color: [1.0, 0.5, 0.0], probability: 0.35 }, // Orange
                { color: [1.0, 0.0, 0.0], probability: 0.05 }, // Red
                { color: [1.0, 1.0, 0.0], probability: 0.05 }, // Yellow
                { color: [0.55, 0.27, 0.07], probability: 0.55 } // Brown
              ];
              const rand = Math.random();
              let sum = 0;
              for (let color of autumnColors) {
                sum += color.probability;
                if (rand <= sum) {
                  leafColor = color.color;
                  break;
                }
              }
              break;
            case "winter":
              leafColor = [1.0, 1.0, 1.0]; 
              break;
          }

          colores.push(...leafColor); 
        }
        break;
      case "+":
        currentAngleX += angle;
        break;
      case "-":
        currentAngleX -= angle;
        break;
      case "&":
        currentAngleY += angle+20;
        break;
      case "^":
        currentAngleY -= angle+20;
        break;
      case "[":
        stack.push({ x, y, z, currentAngleX, currentAngleY, currentAngleZ, depth });
        depth++;
        break;
      case "]":
        const state = stack.pop();
        x = state.x;
        y = state.y;
        z = state.z;
        currentAngleX = state.currentAngleX;
        currentAngleY = state.currentAngleY;
        currentAngleZ = state.currentAngleZ;
        depth = state.depth;
        vertices.push(x, y, z); // Nueva rama
        colores.push(0.55, 0.27, 0.07); // Color marrón para ramas
        break;
    }
  }

  return { vertices: new Float32Array(vertices), colores: new Float32Array(colores) };
}





   //Variables de posicion de raton
   var ratonAbajo = false;
   var posRatonX, posRatonY;

   //Matrices: ModelViewer y Proyeccion
   var mvMatrix, pMatrix;


/****************/
/** FUNCIONES **/
/****************/
/*********************** RATON: Funciones de control del Movimiento y Rotación***/

function detectMouse(){


   //EVENTO: pushMouseDown *********************
 
  canvas.addEventListener("mousedown", event=>{
     
      // console.log(1);
       ratonAbajo = true;
       posRatonX = event.clientX;
       posRatonY = event.clientY;

       //console.log(posRatonX, posRatonY);
     });

//EVENTO: pushMouseUp *********************
   window.addEventListener("mouseup", event=>{
     //console.log(2);
       ratonAbajo = false;
      });

//EVENTO: pushMouseUp *********************
window.addEventListener("mousemove", event => {
  if (!ratonAbajo) {
      return;
  }

  var nuevaX = event.clientX;
  var deltaX = nuevaX - posRatonX;

  var idMatrix = mat4.create();

  mat4.fromRotation(idMatrix, degToRad(-deltaX / 2), [0, 1, 0]); // Eje Y, rotación horizontal

  // Apply rotation to the model-view matrix
  mat4.multiply(mvMatrix, idMatrix, mvMatrix);

  posRatonX = nuevaX;
});

 }
/***********************************************************/
function initMatrix(){
       mvMatrix=mat4.create();
       pMatrix=mat4.create();

       mat4.identity(mvMatrix);
       mat4.identity(pMatrix);

}

/***********************************************************/
   function degToRad(degrees) {
       return degrees * Math.PI / 180;
   }
/** *************************************************
 initBuffers: iniciar los Bufferes
 En esta función crearemos el buffer de vértices y el buffer de índices
****************************************************/

function initBuffers(vertices, colores){
/**
** Buffer Vertices
**/
 var idBufferVertices = gl.createBuffer();
 gl.bindBuffer (gl.ARRAY_BUFFER, idBufferVertices);
 gl.bufferData (gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

/**
** Buffer Colores
**/
 var idBufferColores=gl.createBuffer();
 gl.bindBuffer (gl.ARRAY_BUFFER, idBufferColores);
 gl.bufferData (gl.ARRAY_BUFFER, new Float32Array(colores), gl.STATIC_DRAW);

 /**
 * POSICION
 */

  glProgram.vertexPositionAttribute= gl.getAttribLocation(glProgram, "aVertexPosition");
  gl.enableVertexAttribArray(glProgram.vertexPositionAttribute);
  gl.bindBuffer(gl.ARRAY_BUFFER, idBufferVertices);
  gl.vertexAttribPointer(glProgram.vertexPositionAttribute, 3, gl.FLOAT, false, 0, 0);

  /**
  * COLORES
  */
  glProgram.vertexColorAttribute= gl.getAttribLocation(glProgram, "aVertexColor");
  gl.enableVertexAttribArray(glProgram.vertexColorAttribute);
  gl.bindBuffer(gl.ARRAY_BUFFER, idBufferColores);
  gl.vertexAttribPointer(glProgram.vertexColorAttribute,3, gl.FLOAT,false,0,0);
   
   // Localiza la matriz en el glProgram
   glProgram.uMvMatrix = gl.getUniformLocation(glProgram, 'uMvMatrix');

   // Localiza la matriz en el glProgram
   glProgram.uPMatrix = gl.getUniformLocation(glProgram, 'uPMatrix');
   

   }

/*********************** DIBUJAR EsCENA y ANIMAR ***************************/ 

   function drawScene(vertices){
       gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); 

       gl.uniformMatrix4fv(glProgram.uMvMatrix, false, mvMatrix);
       gl.uniformMatrix4fv(glProgram.uPMatrix, false, pMatrix);
       
       gl.drawArrays(gl.LINE_STRIP, 0, vertices.length / 3); 
   }


   function animation(vertices){
     drawScene(vertices);
     requestAnimationFrame(() => animation(vertices));
   }

/** *************************************************
==> Identifica el canvas y su contexto de webgl2
****************************************************/
function initWebGL(){
 /**
 Identificar el canvas y probar si admite el navegador webgl
 */
 canvas=document.getElementById("canvas");
 
  /** Obtener el contexto GL**/
 gl=canvas.getContext("webgl2");
 
 if (gl){
   // Funciones a ejecutar
   setupWebGL();
   initShaders();
   detectMouse();
   createGrammarDropdown();
   switchGrammar(currentGrammarIndex);

 }	
 else{	
   alert ("webgl2 no esta disponible");
 }

}

/******************************************************
Limpia el buffer de color y configura el viewport
*******************************************************/

function setupWebGL()
{
  //Color de fondo del contexto
  // -- son RGB - canal alpha que define la opacidad de un pixel. 
  //                    1.0 opaco
  // Para qué sirve el canal alpha?-- para trabajar en capas
  gl.clearColor(0.53, 0.81, 0.92, 1.0); // Set background color to sky blue
  gl.lineWidth(1.5);

  // rellena el buffer de color con el color indicado por clearColor
  // y pintalo
  // Buffer de profundidad
  gl.enable(gl.DEPTH_TEST);
  //Limpia los dos buffers
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); 	

  //Crea un viewport del tamaño del canvas
  gl.viewport(0, 0, canvas.width, canvas.height);

  //Inicializar matrices modelviewer y projection
  initMatrix();
  setSeasonBackground();
}

/******************************************************
Compila cada uno de los shaders, los linka y obtiene una referencia
al programa con los shaders añadidos y compilados
*******************************************************/

function initShaders()
{
// Esta función inicializa los shaders
      
//1.Obtengo la referencia de los shaders 
 var fs_source = document.getElementById('shader-fs').innerHTML;
 var vs_source = document.getElementById('shader-vs').innerHTML;        
//2. Compila los shaders	
 vertexShader = makeShader(vs_source, gl.VERTEX_SHADER);
 fragmentShader = makeShader(fs_source, gl.FRAGMENT_SHADER);
   
//3. Crea un programa
 glProgram = gl.createProgram();
       
//4. Adjunta al programa cada shader
 gl.attachShader(glProgram, vertexShader);
 gl.attachShader(glProgram, fragmentShader);
 gl.linkProgram(glProgram);

 if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
      alert("No se puede inicializar el Programa .");
     }
     
//5. Usa el programa
 gl.useProgram(glProgram);
}

/******************************************************
Crea cada shader y lo compila
*******************************************************/
       
function makeShader(src, type)
 {
 //COMPILAMOS EL VS
 var shader = gl.createShader(type);
 gl.shaderSource(shader, src);
 gl.compileShader(shader);

 if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
   alert("Error de compilación del shader: " + gl.getShaderInfoLog(shader));     
   }
   return shader;
 }
     
/******
** OJO
*******/
initWebGL();

function createGrammarDropdown() {
  const dropdown = document.getElementById("grammarDropdown");

  grammars.forEach((grammar, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.text = `Árbol ${index + 1}`;
    dropdown.appendChild(option);
  });

  // Obtener el índice de la gramática seleccionada del almacenamiento local
  const savedIndex = localStorage.getItem("selectedGrammarIndex");
  if (savedIndex !== null) {
    dropdown.value = savedIndex;
    switchGrammar(savedIndex);
  } else {
    switchGrammar(currentGrammarIndex);
  }

  dropdown.addEventListener("change", (event) => {
    const selectedIndex = event.target.value;
    localStorage.setItem("selectedGrammarIndex", selectedIndex);
    currentGrammarIndex = selectedIndex;
    validateAndSwitchGrammar();
  });

  document.getElementById("lengthInput").addEventListener("change", (event) => {
    const lengthInput = event.target;
    const errorMessage = document.getElementById("lengthError");
    let value = parseFloat(lengthInput.value);
    if (!isValidLength(value)) {
      lengthInput.style.color = "red";
      errorMessage.style.display = "block";
    } else {
      lengthInput.style.color = "black";
      errorMessage.style.display = "none";
      validateAndSwitchGrammar();
    }
  });

  document.getElementById("iterationsInput").addEventListener("change", (event) => {
    const iterationsInput = event.target;
    const errorMessage = document.getElementById("iterationsError");
    let value = parseInt(iterationsInput.value);
    if (!isValidIterations(value)) {
      iterationsInput.style.color = "red";
      errorMessage.style.display = "block";
    } else {
      iterationsInput.style.color = "black";
      errorMessage.style.display = "none";
      validateAndSwitchGrammar();
    }
  });

  document.getElementById("angleInput").addEventListener("change", (event) => {
    const angleInput = event.target;
    const errorMessage = document.getElementById("angleError");
    let value = parseFloat(angleInput.value);
    if (!isValidAngle(value)) {
      angleInput.style.color = "red";
      errorMessage.style.display = "block";
    } else {
      angleInput.style.color = "black";
      errorMessage.style.display = "none";
      validateAndSwitchGrammar();
    }
  });

  document.getElementById("seasonSelect").addEventListener("change", () => {
    validateAndSwitchGrammar();
  });
}

function isValidLength(value) {
  return value >= 0.001 && value <= 0.1;
}

function isValidIterations(value) {
  return value >= 1 && value <= 6;
}

function isValidAngle(value) {
  return value >= 5 && value <= 30;
}

function validateAndSwitchGrammar() {
  const lengthValue = parseFloat(document.getElementById("lengthInput").value);
  const iterationsValue = parseInt(document.getElementById("iterationsInput").value);
  const angleValue = parseFloat(document.getElementById("angleInput").value);

  if (isValidLength(lengthValue) && isValidIterations(iterationsValue) && isValidAngle(angleValue)) {
    switchGrammar(currentGrammarIndex);
  }
}