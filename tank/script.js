/**
** Ejemplo modificado del extraido del libro "Learning Three Js"
**/

var tank, cannon, turret, wheels, cannonHole, cannonTip, tanque, torreta, completo;
var step;
var scene, camera, renderer;
var spotLight;
var controls;
var keyboard = {};
var moveDistance = 0.1;
var maxWheelRotation = 0.1; // maximum rotation in radians

var wheelsGroup1, wheelsGroup2;
var rightSpot, leftSpot;
var lightsOn = false;
var foco, blackFoco;
var tankTexture, tankTexture2, blackTexture;
var velocity = 0;
var friction = 0.93; // increased friction to reduce inertia
var acceleration = 0.05; // reduced acceleration
var planeSize = 250; // half of the plane size
var selectedTexture = 'tankTexture';

function init() {
   
    // default setup
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer();

    renderer.setClearColor(new THREE.Color(0x00aae4));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;


    // ************ TEXTURAS ************
    var textureLoader = new THREE.TextureLoader();

    var landTexture = textureLoader.load('land_texture2.jpg');
    tankTexture2 = textureLoader.load('tank_texture.jpg', onTextureLoad);
    tankTexture = textureLoader.load('tank_texture2.jpg', onTextureLoad);
    var wheelTexture = textureLoader.load('wheel_texture.jpg'); // load the wheel texture
    var focoTexture = textureLoader.load('foco2.jpg');
    blackTexture = textureLoader.load('black_texture.jpg', onTextureLoad); // load the black texture

    landTexture.wrapS = THREE.RepeatWrapping;
    landTexture.wrapT = THREE.RepeatWrapping;
    landTexture.repeat.set(5, 5);

    tankTexture.wrapS = THREE.RepeatWrapping;
    tankTexture.wrapT = THREE.RepeatWrapping;
    tankTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tankTexture.repeat.set(2, 1);

    tankTexture2.wrapS = THREE.RepeatWrapping;
    tankTexture2.wrapT = THREE.RepeatWrapping;
    tankTexture2.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tankTexture2.repeat.set(2, 1);

    blackTexture.wrapS = THREE.RepeatWrapping;
    blackTexture.wrapT = THREE.RepeatWrapping;
    blackTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    blackTexture.repeat.set(2, 1);

    var tierra = new THREE.MeshStandardMaterial({ 
        map: landTexture,
        roughness: 0.8,
        metalness: 0.0,
        side: THREE.DoubleSide
    });
 

    // create the ground plane with diffuse material
    var planeGeometry = new THREE.PlaneGeometry(500, 500);
    var plane = new THREE.Mesh(planeGeometry, tierra);

    plane.rotation.x = -0.5 * Math.PI;
    plane.receiveShadow = true;

    // add the plane to the scene
    scene.add(plane);

    completo = new THREE.Group();

    const widthBottom = 20; // Ancho de la base inferior
    const depthBottom = 30; // Profundidad de la base inferior
    const widthTop = 18; // Ancho de la base superior
    const depthTop = 22; // Profundidad de la base superior 
    var height = 7; // Altura
 
    // Vértices
    const vertices = [
        // Base inferior (y = 0)
        -widthBottom / 2, 1, -depthBottom / 2, // 0
        widthBottom / 2, 1, -depthBottom / 2, // 1
        widthBottom / 2, 1, depthBottom / 2, // 2
        -widthBottom / 2, 1, depthBottom / 2, // 3

        // Base superior (y = altura)
        -widthTop / 2, height, -depthTop / 2, // 4
        widthTop / 2, height, -depthTop / 2, // 5
        widthTop / 2, height, depthTop / 2, // 6
        -widthTop / 2, height, depthTop / 2, // 7
    ];


    const indices = [
        // Base inferior
        0, 1, 2,
        0, 2, 3,

        // Base superior
        4, 5, 6,
        4, 6, 7,

        // Caras laterales
        0, 1, 5,
        0, 5, 4,

        1, 2, 6,
        1, 6, 5,

        2, 3, 7,
        2, 7, 6,

        3, 0, 4,
        3, 4, 7,
    ];

    const uvs = [
        0, 1,   
        1, 0.5,  
        0.5, 0,  
        0.5, 1,   

        0, 0,   
        0.5, 0,   
        0.5, 1,  
        0, 1,   
    ];

    //Crear la geometría
    var tankGeometry = new THREE.BufferGeometry();
    tankGeometry.setIndex(indices);

    tankGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    tankGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    tankGeometry.computeVertexNormals();

    var tankMaterial = new THREE.MeshPhongMaterial({ 
        map: tankTexture, 
        envMap: scene.background, 
        reflectivity: 1, 
        shininess: 100,
        side: THREE.DoubleSide
    });

    tank = new THREE.Mesh(tankGeometry, tankMaterial);
    tank.position.y += 1.5;
    //tank.rotation.y -= 0.5 * Math.PI;
    tank.castShadow = true;
    tank.receiveShadow = true;
    completo.add(tank);
 


    // create the turret body with reflective material
    var turretGeometry = new THREE.CylinderGeometry(5, 8, 5, 6);
    var turretMaterial = new THREE.MeshPhongMaterial({ map: tankTexture, envMap: scene.background, reflectivity: 1, shininess: 100 });
    turret = new THREE.Mesh(turretGeometry, turretMaterial);
    turret.castShadow = true;
    turret.receiveShadow = true;

    // position the turret body
    turret.rotation.y = 0.5 * Math.PI; 
    turret.position.x = 0;
    turret.position.y = 10;
    turret.position.z = 0;


    // create the tank cannon with reflective material
    var cannonGeometry = new THREE.CylinderGeometry(1, 1, 19, 32);
    var cannonMaterial = new THREE.MeshPhongMaterial({ map: tankTexture, envMap: scene.background, reflectivity: 1, shininess: 100 });
    cannon = new THREE.Mesh(cannonGeometry, cannonMaterial);
    cannon.castShadow = true;
    cannon.receiveShadow = true;

    // position the cannon
    cannon.rotation.z = 0.5 * Math.PI;
    cannon.rotation.y = 0.5 * Math.PI; 
    cannon.position.x = 0; 
    cannon.position.y = 11; 
    cannon.position.z = 8;


    var cannonHoleGeometry = new THREE.CylinderGeometry(1, 1, 0.1, 32);
    var cannonHoleMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });
    cannonHole = new THREE.Mesh(cannonHoleGeometry, cannonHoleMaterial);
    cannonHole.rotation.z = 0.5 * Math.PI; 
    cannonHole.rotation.y = 0.5 * Math.PI; 
    cannonHole.position.x = 0; 
    cannonHole.position.y = 11;
    cannonHole.position.z = 20;

    // crea un cilindro que representa la punta del cañón
    var cannonTipGeometry = new THREE.CylinderGeometry(1.5, 1.5, 4, 32);
    var cannonTipMaterial = new THREE.MeshPhongMaterial({ map: tankTexture, envMap: scene.background, reflectivity: 1, shininess: 100 });
    cannonTip = new THREE.Mesh(cannonTipGeometry, cannonTipMaterial);
    cannonTip.rotation.z = 0.5 * Math.PI;
    cannonTip.rotation.y = 0.5 * Math.PI;
    cannonTip.position.x = 0;
    cannonTip.position.y = 11;
    cannonTip.position.z = 18;

    // crea otro cilindro que representa la punta del cañón
    var cannonTipGeometry2 = new THREE.CylinderGeometry(1.5, 1.5, 4, 32);
    var cannonTipMaterial2 = new THREE.MeshPhongMaterial({ map: tankTexture, envMap: scene.background, reflectivity: 1, shininess: 100 });
    cannonTip2 = new THREE.Mesh(cannonTipGeometry2, cannonTipMaterial2);
    cannonTip2.rotation.z = 0.5 * Math.PI;
    cannonTip2.rotation.y = 0.5 * Math.PI;
    cannonTip2.position.x = 0;
    cannonTip2.position.y = 11;
    cannonTip2.position.z = 5;




    // create the tank wheels group
    wheels = new THREE.Group();

    // create the tank wheels groups
    wheelsGroup1 = new THREE.Group();
    wheelsGroup2 = new THREE.Group();
 
    // create the tank wheels
    var wheelsGeometry = new THREE.CylinderGeometry(2.5, 2.5, 6, 32);
    var wheelsMaterial = [

        new THREE.MeshLambertMaterial({ color: 0x333333 }), // apply color to the sides
        new THREE.MeshLambertMaterial({ map: wheelTexture }), // apply texture to the bases
        new THREE.MeshLambertMaterial({ map: wheelTexture }) // apply texture to the bases
    ];

    // create and position each wheel
    var wheel1 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel1.rotation.z = 0.5 * Math.PI; 
    //wheel1.rotation.y = 0.5 * Math.PI;
    wheel1.position.set(-6, 2, -9);  
    wheelsGroup1.add(wheel1);

    var wheel2 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel2.rotation.z = 0.5 * Math.PI;
    //wheel2.rotation.y = 0.5 * Math.PI;
    wheel2.position.set(-6, 2, -3);
    wheelsGroup1.add(wheel2);

    var wheel3 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel3.rotation.z = 0.5 * Math.PI;
    //wheel3.rotation.y = 0.5 * Math.PI;
    wheel3.position.set(-6, 2, 3);  
    wheelsGroup1.add(wheel3);

    var wheel4 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel4.rotation.z = 0.5 * Math.PI;
    //wheel4.rotation.y = 0.5 * Math.PI;
    wheel4.position.set(-6, 2, 9);  
    wheelsGroup1.add(wheel4);

    var wheel5 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel5.rotation.z = 0.5 * Math.PI;
    //wheel5.rotation.y = 0.5 * Math.PI;
    wheel5.position.set(6, 2, -9);
    wheelsGroup2.add(wheel5);

    var wheel6 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel6.rotation.z = 0.5 * Math.PI;
    //wheel6.rotation.y = 0.5 * Math.PI;
    wheel6.position.set(6, 2, -3);  
    wheelsGroup2.add(wheel6);

    var wheel7 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel7.rotation.z = 0.5 * Math.PI;
    //wheel7.rotation.y = 0.5 * Math.PI;
    wheel7.position.set(6, 2, 3);  
    wheelsGroup2.add(wheel7);

    var wheel8 = new THREE.Mesh(wheelsGeometry, wheelsMaterial);
    wheel8.rotation.z = 0.5 * Math.PI;
    //wheel8.rotation.y = 0.5 * Math.PI;
    wheel8.position.set(6, 2, 9);  
    wheelsGroup2.add(wheel8);

    wheelsGroup1.position.x = 1;
    wheelsGroup2.position.x = -1;
    wheelsGroup1.position.y = 0.4;
    wheelsGroup2.position.y = 0.4;

    // add the wheels groups to the main wheels group
    wheels.add(wheelsGroup1);
    wheels.add(wheelsGroup2);


    






    // ************ FOCOS ************
    var spotGeometry = new THREE.BoxGeometry(1,1,1);
    var spotMaterial = new THREE.MeshBasicMaterial({color: 0x000000});
    var spot1 = new THREE.Mesh(spotGeometry, spotMaterial);
    spot1.position.set(-5.5, 5, 13.5);
    spot1.castShadow = true;
    completo.add(spot1);
    var spot2 = new THREE.Mesh(spotGeometry, spotMaterial);
    spot2.position.set(5.5, 5, 13.5);
    spot2.castShadow = true; 
    completo.add(spot2);

    rightSpot = new THREE.SpotLight(0xffffff, 0); // initially off
    rightSpot.position.set(-5.5, 5, 13.5);
    rightSpot.target.position.set(-7.5, 4, 18);
    rightSpot.angle = Math.PI / 6;
    rightSpot.penumbra = 0.5;
    rightSpot.castShadow = true;

    completo.add(rightSpot); 
    completo.add(rightSpot.target);

    leftSpot = new THREE.SpotLight(0xffffff, 0); // initially off
    leftSpot.position.set(5.5, 5, 13.5);
    leftSpot.target.position.set(7.5, 4, 18);
    leftSpot.angle = Math.PI / 6;
    leftSpot.penumbra = 0.5;
    leftSpot.castShadow = true;

    completo.add(leftSpot);
    completo.add(leftSpot.target);

    foco = new THREE.MeshStandardMaterial({
        color: 0xffffff,
    });

    blackFoco = new THREE.MeshStandardMaterial({
        map: blackTexture
    });

    // Efecto foco
    var geometry = new THREE.BoxGeometry(2, 2, 0.2);
    var circle1 = new THREE.Mesh(geometry, blackFoco);
    circle1.position.set(-5.5, 5, 14); 
    var circle2 = new THREE.Mesh(geometry, blackFoco);
    circle2.position.set(5.5, 5, 14); 

    completo.add(circle1);
    completo.add(circle2);


    completo.add(wheels);
    scene.add(completo); 

    // position and point the camera to the center of the scene
    camera.position.x = 60;
    camera.position.y = 30;
    camera.position.z = 50;
    camera.lookAt(scene.position);

    torreta = new THREE.Group();

    torreta.add(turret);
    torreta.add(cannon);
    torreta.add(cannonHole);
    torreta.add(cannonTip);
    torreta.add(cannonTip2);
    scene.add(torreta);


    tanque = new THREE.Group();
    tanque.add(tank);
    tanque.add(wheels);
    tanque.add(spot1);
    tanque.add(spot2);
    tanque.add(rightSpot);
    tanque.add(rightSpot.target);
    tanque.add(leftSpot);
    tanque.add(leftSpot.target);
    tanque.add(circle1);
    tanque.add(circle2);
    tanque.add(torreta);
    scene.add(tanque);



    // ************ LUCES ************

    // add subtle ambient lighting
    var ambienLight = new THREE.AmbientLight(0xffffff); 
    ambienLight.intensity = 0.5;
    scene.add(ambienLight);

    var light = new THREE.DirectionalLight(0xffffff, 1);
    light.castShadow = true;

    // define the shadow properties for the light
    light.shadow.camera.left = -200;
    light.shadow.camera.right = 200;
    light.shadow.camera.top = 200;
    light.shadow.camera.bottom = -200;
    light.shadow.camera.near = 0.5;
    light.shadow.camera.far = 400; 

    // add spotlight for the shadows
    light.position.set(20, 80, 50);
    light.target.position.set(0, 0, 0);

    light.shadow.mapSize.width = 8192;
    light.shadow.mapSize.height = 8192; 

    light.shadow.bias = -0.0003; 
    light.shadow.normalBias = 0.0001;


    scene.add(light);

    completo.castShadow = true;
    completo.receiveShadow = true;

    // add the output of the renderer to the html element
    document.getElementById("contenedor").appendChild(renderer.domElement);

    // create the legend
    var legend = document.createElement('div');
    legend.style.position = 'absolute';
    legend.style.top = '10px';
    legend.style.left = '10px';
    legend.style.color = 'white';
    legend.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    legend.style.padding = '10px';
    legend.innerHTML = `
        <h3>Controles</h3>
        <p><strong>W-A-S-D:</strong> Mover tanque</p>
        <p><strong>→ ←:</strong> Rotar torreta</p>
        <p><strong>L:</strong> Encender/Apagar luces</p>
        <p><strong>1/2/3:</strong> Cambiar textura </p>
    `;
    document.body.appendChild(legend);

    



    // add orbit controls
    createControls();

    // Control de la velocidad
    const gui = new dat.GUI();
    const params = { Velocidad: 5 };
    gui.add(params, 'Velocidad').min(1).max(10).step(1).onChange(value => {
        acceleration = 0.01*value;
    }); 

    //Control de la intensidad de la luz
    const gui2 = new dat.GUI();
    const params2 = { Luz: 1 };
    gui2.add(params2, 'Luz').min(0).max(1).step(0.1).onChange(value => {
        light.intensity = value; 
        if (value < 0.7 && value > 0.3) {
            ambienLight.color.lerp(new THREE.Color(0xefbca2), 0.1); // gradual change to orange
            light.color.lerp(new THREE.Color(0xefbca2), 0.1); // gradual change to orange
            renderer.setClearColor(new THREE.Color(0x3a5db1), 1); // gradual change to dark blue background
            title.innerHTML = "Tarde";
        } else if (value < 0.4) {
            ambienLight.color.lerp(new THREE.Color(0x394abb), 0.1); // gradual change to dark blue
            light.color.lerp(new THREE.Color(0x394abb), 0.1); // gradual change to dark blue
            renderer.setClearColor(new THREE.Color(0x0c235a), 1); // gradual change to black background
            title.innerHTML = "Noche";
        } else if (value > 0.6) {
            ambienLight.color.lerp(new THREE.Color(0xffffff), 0.1); // gradual change to white
            light.color.lerp(new THREE.Color(0xffffff), 0.1); // gradual change to white
            renderer.setClearColor(new THREE.Color(0x00aae4), 1); // gradual change to blue background
            title.innerHTML = "Mañana";
        }
    });

    // Create the title element
    var title = document.createElement('div');
    title.style.position = 'absolute';
    title.style.top = '10px';
    title.style.left = '50%';
    title.style.transform = 'translateX(-50%)';
    title.style.color = 'white';
    title.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    title.style.padding = '10px';
    title.style.fontSize = '24px';
    title.style.fontWeight = 'bold';
    title.innerHTML = "Mañana";
    document.body.appendChild(title);

    // add event listeners for keyboard input
    document.addEventListener('keydown', onDocumentKeyDown, false);
    document.addEventListener('keyup', onDocumentKeyUp, false);

    // call the render function
    step = 0;
    renderScene();
}

function onTextureLoad() {

    //Añade un fondo al texto de selección de textura
    var textureSelectionBackground = document.createElement('div');
    textureSelectionBackground.style.position = 'absolute';
    textureSelectionBackground.style.top = '-20px';
    textureSelectionBackground.style.left = '487px';
    textureSelectionBackground.style.width = '210px';
    textureSelectionBackground.style.height = '120px';
    textureSelectionBackground.style.backgroundColor = 'rgba(0, 0, 0, 0.2)';
    document.body.appendChild(textureSelectionBackground);

    // Create texture selection squares
    var textureContainer = document.createElement('div');
    textureContainer.style.position = 'absolute';
    textureContainer.style.top = '30px';
    textureContainer.style.left = '500px';
    textureContainer.style.display = 'flex';
    textureContainer.style.gap = '10px';
    document.body.appendChild(textureContainer);



    // Texto de selección de textura
    var textureSelection = document.createElement('h3');
    textureSelection.style.position = 'absolute';
    textureSelection.style.top = '-15px';
    textureSelection.style.left = '500px';
    textureSelection.style.color = 'white';
    textureSelection.innerHTML = 'Selecciona una textura:';
    document.body.appendChild(textureSelection);

   

    var texture1 = createTextureSquare(tankTexture.image.src, 'tankTexture');
    var texture2 = createTextureSquare(tankTexture2.image.src, 'tankTexture2');
    var texture3 = createTextureSquare(blackTexture.image.src, 'blackTexture');

    textureContainer.appendChild(texture1);
    textureContainer.appendChild(texture2);
    textureContainer.appendChild(texture3);
}

function createTextureSquare(src, textureName) {
    var square = document.createElement('div');
    square.style.width = '50px';
    square.style.height = '50px';
    square.style.backgroundImage = `url(${src})`;
    square.style.backgroundSize = 'cover';
    square.style.border = '2px solid white';
    square.addEventListener('click', () => {
        selectedTexture = textureName;
        updateTextureSelection();
        changeTankTexture(textureName);
    });
    return square;
}

function updateTextureSelection() {
    document.querySelectorAll('div[style*="background-image"]').forEach(square => {
        square.style.border = square.style.backgroundImage.includes(selectedTexture) ? '2px solid red' : '2px solid white';
    });
}

function changeTankTexture(textureName) {
    let texture;
    if (textureName === 'tankTexture') {
        texture = tankTexture;
    } else if (textureName === 'tankTexture2') {
        texture = tankTexture2;
    } else if (textureName === 'blackTexture') {
        texture = blackTexture;
    }

    tank.material.map = texture;
    tank.material.needsUpdate = true;
    turret.material.map = texture;
    turret.material.needsUpdate = true;
    cannon.material.map = texture;
    cannon.material.needsUpdate = true;
    cannonTip.material.map = texture;
    cannonTip.material.needsUpdate = true;
    cannonTip2.material.map = texture;
    cannonTip2.material.needsUpdate = true;
}

function createControls() {
    controls = new THREE.OrbitControls(camera, renderer.domElement);

    controls.minPolarAngle = 1; // Límite inferior (mirar hacia arriba)
    //controls.maxPolarAngle = Math.PI; // Límite superior (mirar hacia abajo)
    controls.minDistance = 30; // Distancia mínima
    controls.maxDistance = 300; // Distancia máxima

    controls.enableDamping = true; // Activa amortiguación para movimientos suaves
    controls.dampingFactor = 0.3;

    controls.rotateSpeed = 0.3;
    controls.zoomSpeed = 1.2;
    controls.panSpeed = 0.8;

    const groundLevel = 3;

    controls.addEventListener('change', () => {
        if (camera.position.y < groundLevel) {
            camera.position.y = groundLevel; // Reposicionar por encima del suelo
        }
    });

    controls.update(); // Asegurarse de aplicar los cambios iniciales

    controls.keys = [65, 83, 68];
}

function onDocumentKeyDown(event) {
    keyboard[event.keyCode] = true;
    if (event.keyCode === 76) { // 'L' key
        lightsOn = !lightsOn;
        rightSpot.intensity = lightsOn ? 3 : 0;
        leftSpot.intensity = lightsOn ? 3 : 0;
        var newMaterial = lightsOn ? foco : blackFoco;
        tanque.children.forEach(child => {
            if (child.material === foco || child.material === blackFoco) {
                child.material = newMaterial;
            }
        });
    }
    if (event.keyCode === 49) { // '1' key
        selectedTexture = 'tankTexture';
        updateTextureSelection();
        changeTankTexture('tankTexture');
    }
    if (event.keyCode === 50) { // '2' key
        selectedTexture = 'tankTexture2';
        updateTextureSelection();
        changeTankTexture('tankTexture2');
    }
    if (event.keyCode === 51) { // '3' key
        selectedTexture = 'blackTexture';
        updateTextureSelection();
        changeTankTexture('blackTexture');
    }
}

function onDocumentKeyUp(event) {
    keyboard[event.keyCode] = false;
}

function renderScene() {
    // rotar el tanque
    if (keyboard[68]) { // 'D' key 
        tanque.rotation.y -= 0.02; 
        if(wheelsGroup1.rotation.y > -maxWheelRotation && wheelsGroup2.rotation.y > -maxWheelRotation) {
            wheelsGroup1.rotation.y -= 0.02;
            wheelsGroup2.rotation.y -= 0.02;
        }
    }

    if (keyboard[65]) { // 'A' key
        tanque.rotation.y += 0.02;
        if(wheelsGroup1.rotation.y < maxWheelRotation && wheelsGroup2.rotation.y < maxWheelRotation) {
            wheelsGroup1.rotation.y += 0.02;
            wheelsGroup2.rotation.y += 0.02;
        }
    }

    // mover el tanque hacia adelante o atrás
    if (keyboard[87]) { // 'W' key
        velocity += acceleration;
        if (wheelsGroup1.rotation.y > 0 && wheelsGroup2.rotation.y > 0 && !keyboard[65] && !keyboard[68]) {
            wheelsGroup1.rotation.y -= 0.01; // rotate wheels
            wheelsGroup2.rotation.y -= 0.01; // rotate wheels
        } else if (wheelsGroup1.rotation.y < 0 && wheelsGroup2.rotation.y < 0 && !keyboard[65] && !keyboard[68]) {
            wheelsGroup1.rotation.y += 0.01; // rotate wheels 
            wheelsGroup2.rotation.y += 0.01; // rotate wheels
        }

        // Rotate each child wheel
        wheelsGroup1.children.forEach(wheel => {
            wheel.rotation.x += 0.1*velocity;
        });
        wheelsGroup2.children.forEach(wheel => {
            wheel.rotation.x += 0.1*velocity;
        });


    }
    if (keyboard[83]) { // 'S' key 
        velocity -= acceleration;
        if (wheelsGroup1.rotation.y > 0 && wheelsGroup2.rotation.y > 0 && !keyboard[65] && !keyboard[68]) {
            wheelsGroup1.rotation.y -= 0.01; // rotate wheels
            wheelsGroup2.rotation.y -= 0.01; // rotate wheels
        } else if (wheelsGroup1.rotation.y < 0 && wheelsGroup2.rotation.y < 0 && !keyboard[65] && !keyboard[68]) {
            wheelsGroup1.rotation.y += 0.01; // rotate wheels 
            wheelsGroup2.rotation.y += 0.01; // rotate wheels
        }

        // Rotate each child wheel
        wheelsGroup1.children.forEach(wheel => {
            wheel.rotation.x += 0.1*velocity;
        });
        wheelsGroup2.children.forEach(wheel => {
            wheel.rotation.x += 0.1*velocity;
        });
    }

        // Apply friction to velocity
        velocity *= friction;

        // Update tank position based on velocity
        tanque.position.x += velocity * Math.sin(tanque.rotation.y);
        tanque.position.z += velocity * Math.cos(tanque.rotation.y);

        // Ensure the tank stays within the plane boundaries
        tanque.position.x = Math.max(-planeSize, Math.min(planeSize, tanque.position.x));
        tanque.position.z = Math.max(-planeSize, Math.min(planeSize, tanque.position.z));
    
    // Rotate each child wheel based on velocity
    wheelsGroup1.children.forEach(wheel => {
        wheel.rotation.x += 0.5 * velocity; 
    });
    wheelsGroup2.children.forEach(wheel => {
        wheel.rotation.x += 0.5 * velocity;
    });

    // rotar la torreta  
    if (keyboard[37]) { // flecha izquierda
        tanque.children.forEach(child => {
            if (child === torreta) {
                child.rotation.y += 0.02;
            }
        });
    }
    if (keyboard[39]) { // flecha derecha
        tanque.children.forEach(child => {
            if (child === torreta) {
                child.rotation.y -= 0.02;
            }
        });
    }

    // mover el spotlight
    //spotLight.position.x = completo.position.x + 10; 

    // actualizar controles
    controls.update();
 
    // renderizar escena
    requestAnimationFrame(renderScene);
    renderer.render(scene, camera);
}
