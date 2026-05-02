let canvas = document.querySelector("#cnv");
let ctx = canvas.getContext("2d");
let backgroundColor = "#ffffff";
let selectedShapeIndex = -1;

// Lista figurilor desenate 
let shapes = [];

// selector instrument si proprietati
let toolSelect = document.querySelector("#tool");
let colorInput = document.querySelector("#color");
let widthInput = document.querySelector("#width");

let currentTool = "ellipse";
let currentColor = "#000000";
let currentLineWidth = 2;

toolSelect.addEventListener("change", function () {
  currentTool = this.value;
});

colorInput.addEventListener("change", function () {
  currentColor = this.value;
});

widthInput.addEventListener("change", function () {
  currentLineWidth = this.value;
});


// Functie desenare elipsa
function drawEllipse(centerX, centerY, radiusX, radiusY, lineWidth) {
    ctx.save();     // salveaza starea curanta a contextului

    ctx.translate(centerX, centerY);
    ctx.scale(radiusX, radiusY);
    ctx.beginPath();
    ctx.lineWidth = lineWidth / Math.max(radiusX, radiusY);

    ctx.arc(0, 0, 1, 0, 2 * Math.PI);
    ctx.stroke();

    ctx.restore();
}

// Functie desenare dreptunghi
function drawRectangle(x1, y1, x2, y2) {
  let x = Math.min(x1, x2);
  let y = Math.min(y1, y2);
  let w = Math.abs(x2 - x1);
  let h = Math.abs(y2 - y1);

  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.stroke();
}

// Functie desenare linie
function drawLine(x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Desenare cu mouse + preview
let isDrawing = false;
let startX = 0;
let startY = 0;
let savedImage = null;

canvas.addEventListener("mousedown", function (e) {
  let r = canvas.getBoundingClientRect();
  startX = e.x - r.left;
  startY = e.y - r.top;

  savedImage = ctx.getImageData(0, 0, canvas.width, canvas.height);
  isDrawing = true;
});

canvas.addEventListener("mousemove", function (e) {
  if (!isDrawing) return;

  let r = canvas.getBoundingClientRect();
  let currentX = e.x - r.left;
  let currentY = e.y - r.top;

  // refacem desenul anterior
  ctx.putImageData(savedImage, 0, 0);

  // aplicam culoarea si grosimea selectate
  ctx.strokeStyle = currentColor;
  ctx.lineWidth = currentLineWidth;

  if (currentTool === "ellipse") {
    let centerX = (startX + currentX) / 2;
    let centerY = (startY + currentY) / 2;
    let radiusX = Math.abs(currentX - startX) / 2;
    let radiusY = Math.abs(currentY - startY) / 2;
    drawEllipse(centerX, centerY, radiusX, radiusY, currentLineWidth);
  }

  if (currentTool === "rectangle") {
    drawRectangle(startX, startY, currentX, currentY);
  }

  if (currentTool === "line") {
    drawLine(startX, startY, currentX, currentY);
  }
});

canvas.addEventListener("mouseup", function (e) {
  if (!isDrawing) return;
  isDrawing = false;

  let r = canvas.getBoundingClientRect();
  let endX = e.x - r.left;
  let endY = e.y - r.top;

  // salvam figura desenata 
  if (currentTool === "ellipse") {
    shapes.push({
      type: "ellipse",
      cx: (startX + endX) / 2,
      cy: (startY + endY) / 2,
      rx: Math.abs(endX - startX) / 2,
      ry: Math.abs(endY - startY) / 2,
      color: currentColor,
      width: currentLineWidth
    });
  }

  if (currentTool === "rectangle") {
    shapes.push({
      type: "rectangle",
      x: Math.min(startX, endX),
      y: Math.min(startY, endY),
      w: Math.abs(endX - startX),
      h: Math.abs(endY - startY),
      color: currentColor,
      width: currentLineWidth
    });
  }

  if (currentTool === "line") {
    shapes.push({
      type: "line",
      x1: startX,
      y1: startY,
      x2: endX,
      y2: endY,
      color: currentColor,
      width: currentLineWidth
    });
  }
  redrawCanvas();
  updateShapeList();
});

// export PNG
document.querySelector("#exportPNG").addEventListener("click", function () {
  let imageData = canvas.toDataURL("image/png");

  let link = document.createElement("a");
  link.href = imageData;
  link.download = "desen.png";

  link.click();
});

// export JPEG
document.querySelector("#exportJPG").addEventListener("click", function () {
  let imageData = canvas.toDataURL("image/jpeg");

  let link = document.createElement("a");
  link.href = imageData;
  link.download = "desen.jpg";

  link.click();
});

// Export desen curent in format vectorial SVG
document.querySelector("#exportSVG").addEventListener("click", function () {
  let svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}">`;

  for (let s of shapes) {
    if (s.type === "ellipse") {
      svg += `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}"
               fill="none" stroke="${s.color}" stroke-width="${s.width}" />`;
    }

    if (s.type === "rectangle") {
      svg += `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}"
               fill="none" stroke="${s.color}" stroke-width="${s.width}" />`;
    }

    if (s.type === "line") {
      svg += `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}"
               stroke="${s.color}" stroke-width="${s.width}" />`;
    }
  }

  svg += "</svg>";

  let blob = new Blob([svg], { type: "image/svg+xml" });
  let url = URL.createObjectURL(blob);

  let link = document.createElement("a");
  link.href = url;
  link.download = "desen.svg";
  link.click();

  URL.revokeObjectURL(url);
});

// Redesenare canvas: background + toate figurile
function redrawCanvas() {
  // desenare background 
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // redesenare figuri existente
  for (let s of shapes) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width;

    if (s.type === "ellipse") {
      ctx.strokeStyle = s.color;
      drawEllipse(s.cx, s.cy, s.rx, s.ry, s.width);
    }


    if (s.type === "rectangle") {
      drawRectangle(s.x, s.y, s.x + s.w, s.y + s.h);
    }

    if (s.type === "line") {
      drawLine(s.x1, s.y1, s.x2, s.y2);
    }
  }
}

// Selectare culoare background
let bgColorInput = document.querySelector("#bgcolor");

bgColorInput.addEventListener("change", function () {
  backgroundColor = this.value;
  redrawCanvas();
});

// Afisare lista figuri + posibilitate de stergere
function updateShapeList() {
  let list = document.querySelector("#shapeList");
  list.innerHTML = "";

  for (let i = 0; i < shapes.length; i++) {
    let s = shapes[i];
    let li = document.createElement("li");

    li.textContent = `${i + 1}. ${s.type}`;
    li.style.cursor = "pointer";

    // selectare figura
    li.addEventListener("click", function () {
      selectedShapeIndex = i;
      showEditFields();
    });

    // stergere
    let btn = document.createElement("button");
    btn.textContent = "Șterge";

    btn.addEventListener("click", function (e) {
      e.stopPropagation();      // sa nu selecteze figura
      shapes.splice(i, 1);
      selectedShapeIndex = -1;
      redrawCanvas();
      updateShapeList();
      clearEditFields();
    });

    li.appendChild(document.createTextNode(" "));
    li.appendChild(btn);
    list.appendChild(li);
  }
}

function clearEditFields() {
  document.querySelector("#editFields").innerHTML = "";
}

function showEditFields() {
  let container = document.querySelector("#editFields");
  container.innerHTML = "";

  if (selectedShapeIndex < 0) return;

  let s = shapes[selectedShapeIndex];

  // functie pentru input numeric
  function addInput(labelText, value, onChange) {
    let label = document.createElement("label");
    label.textContent = labelText;

    let input = document.createElement("input");
    input.type = "number";
    input.value = value;

    input.addEventListener("change", function () {
      onChange(parseFloat(this.value));
      redrawCanvas();
    });

    container.appendChild(label);
    container.appendChild(input);
    container.appendChild(document.createElement("br"));
  }

  if (s.type === "ellipse") {
    addInput("cx", s.cx, v => s.cx = v);
    addInput("cy", s.cy, v => s.cy = v);
    addInput("rx", s.rx, v => s.rx = v);
    addInput("ry", s.ry, v => s.ry = v);
  }

  if (s.type === "rectangle") {
    addInput("x", s.x, v => s.x = v);
    addInput("y", s.y, v => s.y = v);
    addInput("width", s.w, v => s.w = v);
    addInput("height", s.h, v => s.h = v);
  }

  if (s.type === "line") {
    addInput("x1", s.x1, v => s.x1 = v);
    addInput("y1", s.y1, v => s.y1 = v);
    addInput("x2", s.x2, v => s.x2 = v);
    addInput("y2", s.y2, v => s.y2 = v);
  }
}
