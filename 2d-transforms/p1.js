// Funcionalidad Javascript 
// Funciones generales de webgl
/** *************************************
   VARIABLES GLOBALES
*****************************************/
 var canvas=null; // variable que identifica el canvas donde se pinta
 var gl =null; // variable contexto webgl2 de la aplicación
 
 var vertexShader,fragmentShader, glProgram;
 var escalaX, escalaY = 1;
 var trasX, trasY, angle = 0;
 var giro;
 var ejeSeleccionado = 'XY';

 // Valores por defecto
const valoresPorDefecto = {
    angle: 0,
    escala: 1,
    trasX: 0,
    trasY: 0,
	colorFigura : [0.0, 0.0, 0.0, 1.0]
};

// Los datos de los vertices
var model = {
	"vertices" : [ 
	-0.4, 0.5, 0, //0
	-0.78, 0.65, 0,  //1
	-0.4, 0.65, 0,  
	-0.35, 0.6, 0, 
	0.2, 0.6, 0, //4
	0.45, 0.6, 0, 
	0.45, 0.65, 0, 
	0.6, 0.65, 0, //7
	0.6, 0.6, 0, 
	0.6, 0.4, 0, 
	0.52, 0.19, 0,  //10
	0.3, 0.36, 0,  
	0.1, 0.36, 0, 
	0.05, 0.3, 0, //13
	0.05, 0.05, 0, 
	-0.18, 0.05, 0, 
	-0.3, -0.05, 0, //16
	-0.35, -0.1, 0, 
	-0.39, -0.22, 0, 
	-0.3, -0.4, 0, //19
	-0.2, -0.51, 0, 
	0.0, -0.65, 0, 
	0.15, -0.75, 0, //22
	-0.14, -0.7, 0, 
	-0.3, -0.64, 0, 
	-0.5, -0.5, 0, //25
	-0.64, -0.35, 0, 
	-0.7, -0.28, 0, 
	-0.75, -0.1, 0, //28
	-0.38, 0.2, 0, 
	//NUEVOS
	0.4, 0.05, 0, //30
	0.37, 0.2, 0,
	-0.72, 0, 0,
	-0.63, 0.1, 0, //33
	0.55, 0.25, 0,

	0, 0, 0],
    // indices para gl.TRIANGLES
     "indices" : [ 1, 2, 29, 
		2, 3, 0, 
		3, 4, 12, 
		3, 13, 12,  
		3, 13, 15, 
		3, 15, 0, 
		4, 11, 12,  
        4, 5, 11, 
		5, 6, 8, 
		5, 11, 8, 
		6, 7, 8, 
		8, 9, 11, 
		13, 14, 15,
		15, 29, 0,
		15, 29, 16,
		16, 29, 17,
		17, 18, 28,
		18, 27, 18,
		18, 26, 27,
		18, 19, 25,
		18, 25, 26,
		18, 27, 28,
		19, 25, 24,
		19, 20, 24,
		20, 23, 24,
		20, 21, 23,
		21, 22, 23,
		//NUEVOS
		17, 28, 32,
		17, 32, 33,
		17, 29, 33,
		9, 11, 31,
		31, 34, 9,
		34, 31, 10,
		30, 31, 10

	]
     };

	 var angle=0;

/****************/
/** FUNCIONES **/
/****************/


var girarIzquierda = false;
var girarDerecha = false;
var rotacionActiva = false; 
var colorFigura = [0.0, 0.0, 0.0, 1.0]; // Color inicial en negro

// Función para cambiar el color de la figura
function cambiarColorFigura() {
    var hexColor = document.getElementById("colorPicker").value;
    colorFigura = hexToRgbNormalized(hexColor);

    draw();
}

// Función para convertir hexadecimal a RGB normalizado [0, 1]
function hexToRgbNormalized(hex) {
    var bigint = parseInt(hex.slice(1), 16);
    var r = ((bigint >> 16) & 255) / 255;
    var g = ((bigint >> 8) & 255) / 255;
    var b = (bigint & 255) / 255;
    return [r, g, b, 1.0];
}



function iniciarGiroIzquierda() {
    girarIzquierda = true;
    if (!rotacionActiva) {
        rotacionActiva = true; 
        rotateFigure();
    }
}

function iniciarGiroDerecha() {
    girarDerecha = true;
    if (!rotacionActiva) { 
        rotacionActiva = true; 
        rotateFigure();
    }
}

function detenerGiro() {
    girarIzquierda = false;
    girarDerecha = false;
    rotacionActiva = false; // Detener la rotación
}

function rotateFigure() {
    if (girarIzquierda) {
        angle += 3; 
    }
    if (girarDerecha) {
        angle -= 3;
    }
    
    draw(); 

    if (girarIzquierda || girarDerecha) {
        requestAnimationFrame(rotateFigure); 
    }
}


function escalarFigura() {

    escala = document.getElementById('escalar').value;
    draw();
 
}


function trasladarFiguraX() {

   trasX = document.getElementById('traslacionX').value;
   draw();

}


function trasladarFiguraY() {

   trasY = document.getElementById('traslacionY').value;
   draw();

}


// Función para reiniciar valores
function resetear() {
    angle = valoresPorDefecto.angle; // Reinicia el ángulo
    escala = valoresPorDefecto.escala; // Reinicia la escala
    trasX = valoresPorDefecto.trasX; // Reinicia la traslación en X
    trasY = valoresPorDefecto.trasY; // Reinicia la traslación en Y
	colorFigura = valoresPorDefecto.colorFigura;
	ejeSeleccionado = 'XY';
    // Actualiza los controles de entrada
    document.getElementById('escalar').value = escala;
    document.getElementById('traslacionX').value = trasX;
    document.getElementById('traslacionY').value = trasY;
	document.getElementById('colorPicker').value = "#000000"
	document.getElementById('rotateXY').checked = true;
	document.getElementById('rotateXZ').checked = false;
    document.getElementById('rotateYZ').checked = false;

    draw();
}


function seleccionarEje(eje) {
    // Desmarcar los otros checkboxes
    document.getElementById('rotateXY').checked = false;
    document.getElementById('rotateXZ').checked = false;
    document.getElementById('rotateYZ').checked = false;

    // Marcar solo el que fue seleccionado
    document.getElementById('rotate' + eje).checked = true;

    // Actualizar el eje seleccionado
    ejeSeleccionado = eje;
}




/** *************************************************
	initBuffers: iniciar los Bufferes
	En esta función crearemos el buffer de vértices y el buffer de índices
 ****************************************************/

function initBuffers(){
 //Buffer Vertices
  model.idBufferVertices = gl.createBuffer();
  gl.bindBuffer (gl.ARRAY_BUFFER, model.idBufferVertices);
  gl.bufferData (gl.ARRAY_BUFFER, new Float32Array(model.vertices), gl.STATIC_DRAW);
  
  //Buffer de Indices a vértices
  model.idBufferIndices = gl.createBuffer();
  gl.bindBuffer (gl.ELEMENT_ARRAY_BUFFER, model.idBufferIndices);
  gl.bufferData (gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(model.indices), gl.STATIC_DRAW);


}

/** *************************************************
	draw (model): Enlazar los bufferes a los vértices declarados
	
 ****************************************************/
function draw(){

	/**
	* POSICION
	*/

	glProgram.vertexPositionAttribute= gl.getAttribLocation(glProgram, "aVertexPosition");

	//Habilitamos el atributo: queremos proporcionar los datos de la posicion desde un buffer
	gl.enableVertexAttribArray(glProgram.vertexPositionAttribute);

	gl.bindBuffer(gl.ARRAY_BUFFER, model.idBufferVertices);
  	gl.vertexAttribPointer(glProgram.vertexPositionAttribute, 3, gl.FLOAT, false, 0, 0);

  	//Para Indices
  	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, model.idBufferIndices);
  	
	/*
   ** CALCULO DE LA TRANSFORMACION 
   */
   var radian = Math.PI * angle / 180.0; // Convert to radians

   //Creo una matriz con GLMatrix
   var Matrix = mat4.create();

   var translationYMatrix = mat4.create();
   mat4.fromTranslation(translationYMatrix, [0, trasY, 0.0]); 
   mat4.multiply(Matrix, Matrix, translationYMatrix);

   var translationXMatrix = mat4.create();
   mat4.fromTranslation(translationXMatrix, [trasX, 0, 0.0]);
   mat4.multiply(Matrix, Matrix, translationXMatrix);

	var rotationMatrix = mat4.create();
	if (ejeSeleccionado === 'XY') {
        mat4.fromRotation(rotationMatrix, radian, [0, 0, 1]); // Rotación en el plano XY (alrededor de Z)
    } else if (ejeSeleccionado === 'XZ') {
        mat4.fromRotation(rotationMatrix, radian, [0, 1, 0]); // Rotación en el plano XZ (alrededor de Y)
    } else if (ejeSeleccionado === 'YZ') {
        mat4.fromRotation(rotationMatrix, radian, [1, 0, 0]); // Rotación en el plano YZ (alrededor de X)
    }
	mat4.multiply(Matrix, Matrix, rotationMatrix);

   

   var scaleMatrix = mat4.create();
   mat4.fromScaling(scaleMatrix, [escala, escala, 1.0]); // Escalado en X e Y
   mat4.multiply(Matrix, Matrix, scaleMatrix);





   //Localiza la variable en el programa
   glProgram.uMatrix = gl.getUniformLocation(glProgram, "uMatrix");
   
   //Pasamos los valores
   gl.uniformMatrix4fv(glProgram.uMatrix, false,Matrix);

   // Actualiza el color de la figura en el shader
   var colorUniform = gl.getUniformLocation(glProgram, "uColor");
   gl.uniform4fv(colorUniform, colorFigura);
   
   //DIBUJO
   //Dibuja el tipo de primitiva, desde qué elemento comienza y cuantos dibuja
   gl.drawElements (gl.TRIANGLES, model.indices.length, gl.UNSIGNED_SHORT, 0);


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

		// Obtener los valores iniciales de los sliders
        escala = document.getElementById('escalar').value;
        trasX = document.getElementById('traslacionX').value;
        trasY = document.getElementById('traslacionY').value;

		// Funciones a ejecutar
		setupWebGL();
		initShaders();
		initBuffers();
		draw();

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
	gl.clearColor(1,1,1,1.0);
  	gl.lineWidth(1.5);

	// rellena el buffer de color con el color indicado por clearColor
	// y pintalo
	gl.clear(gl.COLOR_BUFFER_BIT);	

	//Crea un viewport del tamaño del canvas
	gl.viewport(0, 0, canvas.width, canvas.height);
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
			
