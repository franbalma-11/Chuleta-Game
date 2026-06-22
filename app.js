// 1. INICIALIZACIÓN EN MODO PANTALLA COMPLETA
kaboom({
    canvas: document.querySelector("#juego-canvas"),
    width: 1024,
    height: 576, 
    stretch: true,
    letterbox: true, 
    background: [100, 180, 255], 
});

scene("juego", () => {
    
    setGravity(1400);

    // 2. MAPA AMPLIADO
    const mapa = [
        "F                                          F                                     ",
        "                                                                                 ",
        "                                                                                 ",
        "                                                                                 ",
        "           F                                          F                          ",
        "                                                                                 ",
        "                                                                                 ",
        "                                                                                 ",
        "                                                                                 ",
        "                                                                                 ",
        "                                       * M                                       ",
        "                               ====   ====                                       ",
        "                   * * ",
        "               ^   ===                            ^   ===                        ",
        "           =====                              =========                          ",
        "     * * B                                                      * * ",
        "                    B   ^   ===         B               B   ^  ======            ",
        "================================================================================="
    ];

    const configNivel = {
        tileWidth: 32,
        tileHeight: 32,
        tiles: {
            "=": () => [rect(32, 32), color(139, 69, 19), area(), body({ isStatic: true }), "piso"],
            "^": () => [text("🍷", { size: 32 }), area(), "peligro"],
            "B": () => [text("🥦", { size: 32 }), area(), body(), "enemigo", { dir: -1 }],
            "*": () => [text("🧉", { size: 32 }), area(), "mate"],
            "F": () => [text("🇦🇷", { size: 48 }), "decoracion"], 
            // NUEVA META: La parrilla con fuego y asado
            "M": () => [text("🔥🍖🔥", { size: 42 }), area(), "meta", anchor("bot")], 
        }
    };

    addLevel(mapa, configNivel);

    // 3. EL CUERPO GORDITO DE CHULETA
    const chuleta = add([
        pos(100, 100),
        area({ shape: new Rect(vec2(0), 40, 50) }), 
        body(),
    ]);

    chuleta.add([ rect(40, 50, { radius: 10 }), color(255, 218, 185) ]); // Piel
    chuleta.add([ rect(46, 26, { radius: 6 }), pos(-3, 14), color(200, 40, 40) ]); // Remera
    chuleta.add([ rect(40, 12, { radius: 4 }), pos(0, 38), color(40, 40, 150) ]); // Pantalón
    chuleta.add([ text("👦🏻", { size: 38 }), pos(2, -18) ]); // Cabeza

    // NUEVO: Nombre "CHULETA" flotando sobre la cabeza
    chuleta.add([
        text("CHULETA", { size: 14, font: "monospace" }),
        pos(20, -35), // Lo ubicamos en el centro (20) y bien arriba de la cabeza (-35)
        anchor("center"),
        color(255, 234, 0) // Color amarillo para que resalte en el cielo celeste
    ]);

    const VELOCIDAD = 250;
    const SALTO = 650;
    let puntos = 0; 

    // UI: Contador de Mates Fijo
    const etiquetaPuntos = add([
        text("Mates: 0", { size: 28, font: "monospace" }),
        pos(20, 20),
        fixed(), 
        color(0, 0, 0)
    ]);

    // 4. CONTROLES
    onKeyDown("right", () => { chuleta.move(VELOCIDAD, 0); });
    onKeyDown("left", () => { chuleta.move(-VELOCIDAD, 0); });
    
    onKeyPress("space", () => {
        if (chuleta.isGrounded()) {
            chuleta.jump(SALTO);
        }
    });

    // 5. CÁMARA
    chuleta.onUpdate(() => {
        camPos(chuleta.pos.x, height() / 2);

        if (chuleta.pos.y > height() + 100) {
            go("perdiste", "¡Chuleta se cayó del mapa!");
        }
    });

    onUpdate("enemigo", (enemigo) => {
        enemigo.move(enemigo.dir * 60, 0);
    });

    // 6. COLISIONES
    chuleta.onCollide("enemigo", (enemigo, col) => {
        if (col.isBottom()) {
            destroy(enemigo); 
            chuleta.jump(SALTO / 1.5);
            shake(4);
        } else {
            go("perdiste", "¡El Brócoli Fit te atrapó!");
        }
    });

    chuleta.onCollide("peligro", () => go("perdiste", "¡Pisaste el vino y te mareaste!"));
    
    chuleta.onCollide("mate", (mate) => {
        destroy(mate);
        puntos += 1;
        etiquetaPuntos.text = "Mates: " + puntos;
    });

    chuleta.onCollide("meta", () => go("ganaste", puntos));
});

// PANTALLAS FINALES
scene("perdiste", (mensaje) => {
    add([text("GAME OVER", { size: 54 }), pos(center()), anchor("center"), color(255, 50, 50)]);
    add([text(mensaje, { size: 24 }), pos(width() / 2, height() / 2 + 60), anchor("center")]);
    add([text("Apretá ESPACIO para intentar de nuevo", { size: 18 }), pos(width() / 2, height() / 2 + 120), anchor("center")]);
    onKeyPress("space", () => go("juego"));
});

scene("ganaste", (puntosFinales) => {
    add([text("¡GANASTE!", { size: 54 }), pos(center()), anchor("center"), color(50, 255, 50)]);
    add([text("¡Llegaste a la parrilla con éxito!", { size: 24 }), pos(width() / 2, height() / 2 + 60), anchor("center")]);
    add([text(`Juntaste ${puntosFinales} mates para la previa.`, { size: 22, color: rgb(255, 234, 0) }), pos(width() / 2, height() / 2 + 100), anchor("center")]);
    add([text("Apretá ESPACIO para jugar de nuevo", { size: 18 }), pos(width() / 2, height() / 2 + 150), anchor("center")]);
    onKeyPress("space", () => go("juego"));
});

go("juego");