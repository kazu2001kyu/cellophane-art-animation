// screenshotButtonの設定
window.onload = function () {

    document.getElementById('screenshotButton').addEventListener('click', () => {
        html2canvas(document.body).then((canvas) => {
            downloadImage(canvas.toDataURL());
        });
    });
    function downloadImage(dataUrl) {
        const name = 'screenshot.png';
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = name;
        a.click();
    }
};

// DOM要素の生成
function elCreate() {
    polarizerSelect = select("#polarizerSelect")
    cellophaneAddButton = select("#cellophaneAddButton")
    cellophaneRemoveButton = select("#cellophaneRemoveButton")
}

    // p5Canvasという要素を親要素にする
function fullScreen() {
    let p5Canvas = document.getElementById("p5Canvas")
    let canvas = createCanvas(p5Canvas.clientWidth, p5Canvas.clientHeight, WEBGL)
    canvas.parent("p5Canvas")
}


function cellophaneAddButtonFunction() {
    colabNum += 1;
    let q = colabNum+1;
    // 全要素を削除してから再構築
    select("#cellophaneColabNum").html("");

    // 新しい Cellophane 配列を作成
    cellophaneArr = [];
    for (let i = 1; i <= colabNum; i++) { 
    q = q-1;
    let c = new Cellophane(i,q);
    cellophaneArr.push(c);
    }
}

// 削除ボタンを押したときの処理
function cellophaneRemoveButtonFunction() {
if(colabNum>0){
    colabNum -= 1;
    let q = colabNum+1;
    // 全要素を削除してから再構築
    select("#cellophaneColabNum").html("");

    // 新しい Cellophane 配列を作成
    cellophaneArr = [];
    for (let i = 1; i <= colabNum; i++) { 
    q = q-1;
    let c = new Cellophane(i,q);
    cellophaneArr.push(c);
    }
    }
}

// DOM要素の設定
function elInit() {
    cellophaneAddButton.mousePressed(cellophaneAddButtonFunction)
    cellophaneRemoveButton.mousePressed(cellophaneRemoveButtonFunction)
}

// 光源の強度値の算出
function intensity_max(){
    for(let i=380;i<=750;i++){
        Intensity_all_box[i-380] = osArrOrigin[i-380];
    }
    Intensity_all = math.sum(Intensity_all_box);
    return Intensity_all;
}

// checkboxによって実行される補助線の記述
function checked(){    

            //基準線(0°)
            push();
            translate(0, 0, -60)
            stroke(255,0,0);
            line(0,100,0,-100);
            pop();
                for (let i = 0; i < colabNum; i++) { //colabNumが3の場合, 0,1,2 (1,2,3枚)
                let num = i + 1
                let rotateInput = select("#rotateInput-" + num)
                push()
                rotateZ(rotateInput.value()* PI / 180)
                if (polarizerSelect.value() == "平行ニコル配置") {
                stroke(0, 0, 0) //2024.6.14 透明度を50から20へ変更 (157, 204, 224, 0) 
                } else if (polarizerSelect.value() == "直交ニコル配置") {
                stroke(255, 255, 255) //2024.6.14 透明度を50から20へ変更 (157, 204, 224, 0) 
                }
                    push()
                    translate(0, 0, -60)
                    line(0,100,0,-100);
                    pop()
                pop()
                }
    }

// 偏光板を描画する処理
function createPolarizer(size, x, y, z, pattern) {
    push();
    translate(x, y, z);
    noFill();
    strokeWeight(0.1);
    stroke(0, 200);
    box(size, size, 0);
    if (pattern == 0) {
        for (let i = 0; i < size; i += 5) {
            line(-size / 2 + i, size / 2, 0, -size / 2 + i, -size / 2, 0);
        }
    } else {
        for (let i = 0; i < size; i += 5) {
            line(-size / 2, -size / 2 + i, 0, size / 2, -size / 2 + i, 0);
        }
    }
    pop();
}

// セロハンを描画する処理
function createCellophane(n, rAfter, a,angle_1) {
    // noStroke()
    push()
    rotateZ(rAfter * PI / 180)
    fill(255, 255, 255, 0) //2024.6.14 透明度を50から20へ変更 (157, 204, 224, 0) 
    for (let i = 0; i < n; i++) {
        push()
        translate(-0, 0, -0.1 * (i + a))
        box(2*radius*cos(angle_1),2*radius*sin(angle_1), 0.1)
        pop()
    }
    pop()
}

// 回転行列R(theta)
function r_theta(theta) {
    return [[cos(theta), -sin(theta)], [sin(theta), cos(theta)]]
}

// 回転行列R(-theta)
function mai_r_theta(theta) {
    return [[cos(theta), sin(theta)], [-sin(theta), cos(theta)]]
}

// ジョーンズマトリクス
function jhons(theta) {
    return [
        [sin(theta) ** 2, -sin(theta) * cos(theta)],
        [-sin(theta) * cos(theta), cos(theta) ** 2]
    ]
}

// RGBへの変換
function toRGB(a) {
    if (a <= 0.0031308) {
        a = 12.92 * a;
    } else {
        a = 1.055 * Math.pow(a, 1 / 2.4) - 0.055;
    }
    // 0〜1にクリップ
    a = Math.max(0, Math.min(1, a));
    return Math.round(a * 255);
}

// セロハンの総数の数え上げをする処理
function numInputFunction() {
    cellophaneNum = 0
    for (let i = 0; i < colabNum; i++) {
        let num = i + 1
        let numInput = select("#numInput-" + num)
        cellophaneNum += int(numInput.value())
    }
    return cellophaneNum
}

function keyPressed(){
    if(keyCode==UP_ARROW){
        Cluster1isDead=false;
        BisDead = false;
        CisDead = false;
        Bcount= 0;
        Bdraw =0;
        DrawisDead = false;
        drawT=0;
        drawCount=0;
        changeisDead=false;
    }
}

// tape1枚目のみに色を塗る
function drawTape_1(rAfter1, gAfter1, bAfter1, rotateInput) {
    tape_angle_get = (rotateInput-90) * PI / 180;
    getrectPoint(tape_angle_get);
    for (let i = 0; i < img.pixels.length; i += 4) {
        if (checkA(i / 4)) { img.pixels[i + 0] = rAfter1; img.pixels[i + 1] = gAfter1; img.pixels[i + 2] = bAfter1; }
        else {  
            if (polarizerSelect.value() == "平行ニコル配置") {
                img.pixels[i + 0] = 200; img.pixels[i + 1] = 200; img.pixels[i + 2] = 200;
            } else if (polarizerSelect.value() == "直交ニコル配置") {
                img.pixels[i + 0] = 0; img.pixels[i + 1] = 0; img.pixels[i + 2] = 0;
                }
        }
    }
}

//tapeが2枚以上ある場合における，色の塗りつぶし
function drawTapes(tape_angle,rAftera,gAftera,bAftera,DrawisDead) {

    if(!DrawisDead){
        drawT++;
        if(drawCount==0){
            tape_array = new Array(img.pixels.length/4).fill("");
            tape_arraySum = new Array(img.pixels.length/4).fill("");
            drawCount++;
        }
        drawSize=floor(img.height/colabNum);
        let startYT = (drawT-1)*drawSize;
        let endYT = min(img.height,startYT+drawSize);
        img.loadPixels();
        for (let t = 0; t < colabNum; t++){  //colabNumが3の場合 t=0,1,2 
            tape_angle_get = (tape_angle[t]-90) * PI / 180;
            getrectPoint(tape_angle_get);
        
            for (let i = startYT*img.width; i < endYT*img.width; i ++) {
                if (checkA(i)) {
                    tape_array[i] = "0"
                } else { tape_array[i] = "1" }
                tape_arraySum[i] += tape_array[i];
            }
        }

        for(let i = startYT*img.width; i < endYT*img.width; i ++){
            zz = parseInt(tape_arraySum[i], 2);//"0"又は"1"からなるバイナリ数を数字化
            let index = i*4;
            img.pixels[index] = (rAftera[zz]);
            img.pixels[index + 1] = (gAftera[zz]);
            img.pixels[index + 2] = (bAftera[zz]);
        }
        if(drawT>=colabNum){
            DrawisDead=true;
        }
        img.updatePixels();
    }else{CisDead=true}
}

// ある角度におけるテープの4隅の点の情報を入手
function getrectPoint(tape_angle) {
    push();
    translate(-100, -100);
    let sinValues = [sin(angle_1 + tape_angle-PI/2), sin(angle_2 + tape_angle-PI/2), sin(angle_3 + tape_angle-PI/2), sin(angle_4 + tape_angle-PI/2)];
    let cosValues = [cos(angle_1 + tape_angle-PI/2), cos(angle_2 + tape_angle-PI/2), cos(angle_3 + tape_angle-PI/2), cos(angle_4 + tape_angle-PI/2)];

    x1 = centerX + cosValues[0] * radius;
    y1 = centerY + sinValues[0] * radius;
    x2 = centerX + cosValues[1] * radius;
    y2 = centerY + sinValues[1] * radius;
    x3 = centerX + cosValues[2] * radius;
    y3 = centerY + sinValues[2] * radius;
    x4 = centerX + cosValues[3] * radius;
    y4 = centerY + sinValues[3] * radius;

    push();
    fill(255, 0, 0);
    //ellipse(x1, y1, 10, 10);
    //ellipse(x2, y2, 10, 10);
    //ellipse(x3, y3, 10, 10);
    //ellipse(x4, y4, 10, 10);
    pop();
    line(x1, y1, x2, y2);
    line(x2, y2, x3, y3);
    line(x3, y3, x4, y4);
    line(x4, y4, x1, y1);
    pop();
}

//そのピクセルが，tapeの内部にあるために変更を求められるかを判定
function checkA(i) {
    let x = i % img.width;
    let y = (i - x) / img.width;
    let P0 = { x: x, y: y };
    let P1 = { x: x1, y: y1 };
    let P2 = { x: x2, y: y2 };
    let P3 = { x: x3, y: y3 };
    let P4 = { x: x4, y: y4 };

    let c1 = crossProduct(P0, P1, P2);
    let c2 = crossProduct(P0, P2, P3);
    let c3 = crossProduct(P0, P3, P4);
    let c4 = crossProduct(P0, P4, P1);

    return (c1 > 0 && c2 > 0 && c3 > 0 && c4 > 0) || (c1 < 0 && c2 < 0 && c3 < 0 && c4 < 0);
}

//tape内部にあることを判定する外積計算S
function crossProduct(P, A, B) {
    let AB = { x: B.x - A.x, y: B.y - A.y };
    let AP = { x: P.x - A.x, y: P.y - A.y };
    return AB.x * AP.y - AB.y * AP.x;
}

function applyMedianFilter0() {
    img2.loadPixels();
    let newPixels = [...img2.pixels];
    //[...img2.pixels];
    for (let y = 1; y < img2.height - 1; y++) {
      for (let x = 1; x < img2.width - 1; x++) {
        let index = (x + y * img2.width) * 4;
        let neighbors = [];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let nIndex = ((x + dx) + (y + dy) * img2.width) * 4;
            neighbors.push(img2.pixels[nIndex]);
          }
        }
        neighbors.sort((a, b) => a - b);
        newPixels[index] = neighbors[4];
        newPixels[index + 1] = neighbors[4];
        newPixels[index + 2] = neighbors[4];
      }
    }
    img2.pixels = newPixels;
    img2.updatePixels();
}  

function applyMedianFilter() {
  img2.loadPixels();
  let newPixels = new Uint8ClampedArray(img2.pixels.length);

  for (let y = 0; y < img2.height; y++) {
    for (let x = 0; x < img2.width; x++) {
      let neighborsR = [];
      let neighborsG = [];
      let neighborsB = [];

      // 3x3近傍
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          // 境界画素は最近傍にクリップ
          let nx = Math.min(Math.max(x + dx, 0), img2.width - 1);
          let ny = Math.min(Math.max(y + dy, 0), img2.height - 1);

          let nIndex = (nx + ny * img2.width) * 4;
          neighborsR.push(img2.pixels[nIndex]);     // R
          neighborsG.push(img2.pixels[nIndex + 1]); // G
          neighborsB.push(img2.pixels[nIndex + 2]); // B
        }
      }

      // 中央値を求める（ソートして中央を取る）
      neighborsR.sort((a, b) => a - b);
      neighborsG.sort((a, b) => a - b);
      neighborsB.sort((a, b) => a - b);
      let medianR = neighborsR[4]; // 3x3なので9ピクセル → インデックス4が中央値
      let medianG = neighborsG[4];
      let medianB = neighborsB[4];

      // 出力配列に代入
      let index = (x + y * img2.width) * 4;
      newPixels[index] = medianR;
      newPixels[index + 1] = medianG;
      newPixels[index + 2] = medianB;
      newPixels[index + 3] = img2.pixels[index + 3]; // α値は元のまま
    }
  }

  // 更新
  img2.pixels.set(newPixels);
  img2.updatePixels();
}

function applyMedianFilter2() {
  img3.loadPixels();
  let newPixels = new Uint8ClampedArray(img3.pixels.length);

  for (let y = 0; y < img3.height; y++) {
    for (let x = 0; x < img3.width; x++) {
      let neighborsR = [];
      let neighborsG = [];
      let neighborsB = [];

      // 3x3近傍
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          // 境界画素は最近傍にクリップ
          let nx = Math.min(Math.max(x + dx, 0), img3.width - 1);
          let ny = Math.min(Math.max(y + dy, 0), img3.height - 1);

          let nIndex = (nx + ny * img3.width) * 4;
          neighborsR.push(img3.pixels[nIndex]);     // R
          neighborsG.push(img3.pixels[nIndex + 1]); // G
          neighborsB.push(img3.pixels[nIndex + 2]); // B
        }
      }

      // 中央値を求める（ソートして中央を取る）
      neighborsR.sort((a, b) => a - b);
      neighborsG.sort((a, b) => a - b);
      neighborsB.sort((a, b) => a - b);
      let medianR = neighborsR[4]; // 3x3なので9ピクセル → インデックス4が中央値
      let medianG = neighborsG[4];
      let medianB = neighborsB[4];

      // 出力配列に代入
      let index = (x + y * img3.width) * 4;
      newPixels[index] = medianR;
      newPixels[index + 1] = medianG;
      newPixels[index + 2] = medianB;
      newPixels[index + 3] = img3.pixels[index + 3]; // α値は元のまま
    }
  }

  // 更新
  img3.pixels.set(newPixels);
  img3.updatePixels();
}

function applyMedianFilter02() {
    img3.loadPixels();
    let newPixels = [...img3.pixels];
    //[...img2.pixels];
    for (let y = 1; y < img3.height - 1; y++) {
      for (let x = 1; x < img3.width - 1; x++) {
        let index = (x + y * img3.width) * 4;
        let neighbors = [];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let nIndex = ((x + dx) + (y + dy) * img3.width) * 4;
            neighbors.push(img3.pixels[nIndex]);
          }
        }
        neighbors.sort((a, b) => a - b);
        newPixels[index] = neighbors[4];
        newPixels[index + 1] = neighbors[4];
        newPixels[index + 2] = neighbors[4];
      }
    }
    img3.pixels = newPixels;
    img3.updatePixels();
}  

function applyMedianFilter3() {
  img4.loadPixels();
  let newPixels = new Uint8ClampedArray(img4.pixels.length);

  for (let y = 0; y < img4.height; y++) {
    for (let x = 0; x < img4.width; x++) {
      let neighborsR = [];
      let neighborsG = [];
      let neighborsB = [];

      // 3x3近傍
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          // 境界画素は最近傍にクリップ
          let nx = Math.min(Math.max(x + dx, 0), img4.width - 1);
          let ny = Math.min(Math.max(y + dy, 0), img4.height - 1);

          let nIndex = (nx + ny * img4.width) * 4;
          neighborsR.push(img4.pixels[nIndex]);     // R
          neighborsG.push(img4.pixels[nIndex + 1]); // G
          neighborsB.push(img4.pixels[nIndex + 2]); // B
        }
      }

      // 中央値を求める（ソートして中央を取る）
      neighborsR.sort((a, b) => a - b);
      neighborsG.sort((a, b) => a - b);
      neighborsB.sort((a, b) => a - b);
      let medianR = neighborsR[4]; // 3x3なので9ピクセル → インデックス4が中央値
      let medianG = neighborsG[4];
      let medianB = neighborsB[4];

      // 出力配列に代入
      let index = (x + y * img4.width) * 4;
      newPixels[index] = medianR;
      newPixels[index + 1] = medianG;
      newPixels[index + 2] = medianB;
      newPixels[index + 3] = img4.pixels[index + 3]; // α値は元のまま
    }
  }

  // 更新
  img4.pixels.set(newPixels);
  img4.updatePixels();
}

function applyMedianFilter03() {
    img4.loadPixels();
    let newPixels = [...img4.pixels];
    //[...img2.pixels];
    for (let y = 1; y < img4.height - 1; y++) {
      for (let x = 1; x < img4.width - 1; x++) {
        let index = (x + y * img4.width) * 4;
        let neighbors = [];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let nIndex = ((x + dx) + (y + dy) * img4.width) * 4;
            neighbors.push(img4.pixels[nIndex]);
          }
        }
        neighbors.sort((a, b) => a - b);
        newPixels[index] = neighbors[4];
        newPixels[index + 1] = neighbors[4];
        newPixels[index + 2] = neighbors[4];
      }
    }
    img4.pixels = newPixels;
    img4.updatePixels();
}  

function detectEdges(thresholda) {
    edgePixels1 = new Array(img2.width * img2.height).fill(false);
    let threshold = thresholda;
    
    for (let y = 1; y < img2.height - 1; y++) {
        for (let x = 1; x < img2.width - 1; x++) {
        let index = (x + y * img2.width) * 4;
        let sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
        let sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
        let gx = 0, gy = 0, i = 0;
  
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
            let nx = x + dx;
            let ny = y + dy;
            let nIndex = (nx + ny * img2.width) * 4;
            let intensity = (img2.pixels[nIndex] + img2.pixels[nIndex + 1] + img2.pixels[nIndex + 2]) / 3;
            gx += intensity * sobelX[i];
            gy += intensity * sobelY[i];
            i++;
            }
        }
        let magnitude = sqrt(gx * gx + gy * gy);
        if (magnitude > threshold) {
          edgePixels1[x + y * img2.width] = true;
            }
        }
    }
}

function detectEdges2(thresholda) {
    edgePixels2 = new Array(img3.width * img3.height).fill(false);
    let threshold = thresholda;
    
    for (let y = 1; y < img3.height - 1; y++) {
        for (let x = 1; x < img3.width - 1; x++) {
        let index = (x + y * img3.width) * 4;
        let sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
        let sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
        let gx = 0, gy = 0, i = 0;
  
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
            let nx = x + dx;
            let ny = y + dy;
            let nIndex = (nx + ny * img3.width) * 4;
            let intensity = (img3.pixels[nIndex] + img3.pixels[nIndex + 1] + img3.pixels[nIndex + 2]) / 3;
            gx += intensity * sobelX[i];
            gy += intensity * sobelY[i];
            i++;
            }
        }
        let magnitude = sqrt(gx * gx + gy * gy);
        if (magnitude > threshold) {
          edgePixels2[x + y * img3.width] = true;
            }
        }
    }
}

function detectEdges3(thresholda) {
    edgePixels3 = new Array(img4.width * img4.height).fill(false);
    let threshold = thresholda;
    
    for (let y = 1; y < img4.height - 1; y++) {
        for (let x = 1; x < img4.width - 1; x++) {
        let index = (x + y * img4.width) * 4;
        let sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
        let sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
        let gx = 0, gy = 0, i = 0;
  
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
            let nx = x + dx;
            let ny = y + dy;
            let nIndex = (nx + ny * img4.width) * 4;
            let intensity = (img4.pixels[nIndex] + img4.pixels[nIndex + 1] + img4.pixels[nIndex + 2]) / 3;
            gx += intensity * sobelX[i];
            gy += intensity * sobelY[i];
            i++;
            }
        }
        let magnitude = sqrt(gx * gx + gy * gy);
        if (magnitude > threshold) {
          edgePixels3[x + y * img4.width] = true;
            }
        }
    }
}

function dilateEdges() {
    let newEdgePixels = [...edgePixels1];
    for (let y = dilationSize; y < img2.height - dilationSize; y++) {
      for (let x = dilationSize; x < img2.width - dilationSize; x++) {
        let index = x + y * img2.width;
        if (!edgePixels1[index]) {
          for (let dy = -dilationSize; dy <= dilationSize; dy++) {
            for (let dx = -dilationSize; dx <= dilationSize; dx++) {
              let nIndex = (x + dx) + (y + dy) * img2.width;
              if (edgePixels1[nIndex]) {
                newEdgePixels[index] = true;
              }
            }
          }
        }
      }
    }
    edgePixels1 = newEdgePixels;
}

function dilateEdges2() {
    let newEdgePixels = [...edgePixels2];
    for (let y = dilationSize; y < img3.height - dilationSize; y++) {
      for (let x = dilationSize; x < img3.width - dilationSize; x++) {
        let index = x + y * img3.width;
        if (!edgePixels2[index]) {
          for (let dy = -dilationSize; dy <= dilationSize; dy++) {
            for (let dx = -dilationSize; dx <= dilationSize; dx++) {
              let nIndex = (x + dx) + (y + dy) * img3.width;
              if (edgePixels2[nIndex]) {
                newEdgePixels[index] = true;
              }
            }
          }
        }
      }
    }
    edgePixels2 = newEdgePixels;
}

function dilateEdges3() {
    let newEdgePixels = [...edgePixels];
    for (let y = dilationSize; y < img4.height - dilationSize; y++) {
      for (let x = dilationSize; x < img4.width - dilationSize; x++) {
        let index = x + y * img4.width;
        if (!edgePixels3[index]) {
          for (let dy = -dilationSize; dy <= dilationSize; dy++) {
            for (let dx = -dilationSize; dx <= dilationSize; dx++) {
              let nIndex = (x + dx) + (y + dy) * img4.width;
              if (edgePixels3[nIndex]) {
                newEdgePixels[index] = true;
              }
            }
          }
        }
      }
    }
    edgePixels3 = newEdgePixels;
}

function kmeans(data, k) {
    let centroids = [];
    
    // **k-means++ の初期化**
    centroids.push(data[floor(random(data.length))]); // 最初のクラスタ中心をランダムに1つ選択
    
    for (let i = 1; i < k; i++) {
      let distances = data.map(point => Math.min(...centroids.map(c => distSq(point, c))));
      let sumDist = distances.reduce((a, b) => a + b, 0);
      let r = random(sumDist);
      let acc = 0;
      for (let j = 0; j < distances.length; j++) {
        acc += distances[j];
        if (acc >= r) {
          centroids.push(data[j]);
          break;
        }
      }
    }
  
    let labels = new Array(data.length).fill(0);
    let changed = true;
  
    while (changed) {
      changed = false;
  
      // **各データ点を最近のクラスタに割り当てる**
      for (let i = 0; i < data.length; i++) {
        let minDist = Infinity, label = 0;
        for (let j = 0; j < k; j++) {
          let dist = distSq(data[i], centroids[j]);
          if (dist < minDist) {
            minDist = dist;
            label = j;
          }
        }
        if (labels[i] !== label) {
          labels[i] = label;
          changed = true;
        }
      }
  
      // **クラスタの重心を更新**
      let sums = Array.from({ length: k }, () => [0, 0, 0, 0]);
      for (let i = 0; i < data.length; i++) {
        let label = labels[i];
        sums[label][0] += data[i][0];
        sums[label][1] += data[i][1];
        sums[label][2] += data[i][2];
        sums[label][3] += 1;
      }
  
      for (let j = 0; j < k; j++) {
        if (sums[j][3] > 0) {
          centroids[j] = [sums[j][0] / sums[j][3], sums[j][1] / sums[j][3], sums[j][2] / sums[j][3]];
        }
      }
    }

// 1. 各クラスタのピクセル数を数える
let clusterSizes = Array(k).fill(0);
for (let i = 0; i < labels.length; i++) {
clusterSizes[labels[i]]++;
}

// 2. ピクセル数の多い順にクラスタのインデックスを並び替える
let sortedClusters = Array.from({ length: k }, (_, i) => i).sort((a, b) => clusterSizes[b] - clusterSizes[a]);

// 3. 古いクラスタ番号 → 新しいクラスタ番号 の対応を作る
let newLabelMap = {};
for (let i = 0; i < k; i++) {
  newLabelMap[sortedClusters[i]] = i;
}

// 4. labels 配列のクラスタ番号を変換
for (let i = 0; i < labels.length; i++) {
labels[i] = newLabelMap[labels[i]];
}

return labels;
}


function distSq(a, b) {
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}

// クラスタの平滑化処理
function smoothLabels() {
    for (let iter = 0; iter < iterations; iter++) {
      let newLabels = [...labels1];
  
      for (let y = 0; y < img2.height; y++) {
        for (let x = 0; x < img2.width; x++) {
          let index = x + y * img2.width;
          if (edgePixels1[index]) continue; // エッジ部分はラベル変更しない
  
          let currentLabel = labels1[index];
          let neighborLabels = [];
  
          for (let dy = -floor(n / 2); dy <= floor(n / 2); dy++) {
            for (let dx = -floor(n / 2); dx <= floor(n / 2); dx++) {
              let nx = x + dx;
              let ny = y + dy;
              if (nx >= 0 && nx < img2.width && ny >= 0 && ny < img2.height) {
                let neighborIndex = nx + ny * img2.width;
                neighborLabels.push(labels1[neighborIndex]);
              }
            }
          }
  
          let maxLabel = currentLabel;
          let maxCount = neighborLabels.filter(l => l === currentLabel).length;
  
          if (maxCount > neighborLabels.length / 2) {
            newLabels[index] = maxLabel;
          }
        }
      }
  
      labels1 = [...newLabels]; // 更新
    }
}

// クラスタの平滑化処理2
function smoothLabels2() {
    for (let iter = 0; iter < iterations; iter++) {
      let newLabels = [...labels2];
  
      for (let y = 0; y < img3.height; y++) {
        for (let x = 0; x < img3.width; x++) {
          let index = x + y * img3.width;
          if (edgePixels2[index]) continue; // エッジ部分はラベル変更しない
  
          let currentLabel = labels2[index];
          let neighborLabels = [];
  
          for (let dy = -floor(n / 2); dy <= floor(n / 2); dy++) {
            for (let dx = -floor(n / 2); dx <= floor(n / 2); dx++) {
              let nx = x + dx;
              let ny = y + dy;
              if (nx >= 0 && nx < img3.width && ny >= 0 && ny < img3.height) {
                let neighborIndex = nx + ny * img3.width;
                neighborLabels.push(labels2[neighborIndex]);
              }
            }
          }
  
          let maxLabel = currentLabel;
          let maxCount = neighborLabels.filter(l => l === currentLabel).length;
  
          if (maxCount > neighborLabels.length / 2) {
            newLabels[index] = maxLabel;
          }
        }
      }
  
      labels2 = [...newLabels]; // 更新
    }
}

// クラスタの平滑化処理2
function smoothLabels3() {
    for (let iter = 0; iter < iterations; iter++) {
      let newLabels = [...labels3];
  
      for (let y = 0; y < img4.height; y++) {
        for (let x = 0; x < img4.width; x++) {
          let index = x + y * img4.width;
          if (edgePixels3[index]) continue; // エッジ部分はラベル変更しない
  
          let currentLabel = labels3[index];
          let neighborLabels = [];
  
          for (let dy = -floor(n / 2); dy <= floor(n / 2); dy++) {
            for (let dx = -floor(n / 2); dx <= floor(n / 2); dx++) {
              let nx = x + dx;
              let ny = y + dy;
              if (nx >= 0 && nx < img4.width && ny >= 0 && ny < img4.height) {
                let neighborIndex = nx + ny * img4.width;
                neighborLabels.push(labels3[neighborIndex]);
              }
            }
          }
  
          let maxLabel = currentLabel;
          let maxCount = neighborLabels.filter(l => l === currentLabel).length;
  
          if (maxCount > neighborLabels.length / 2) {
            newLabels[index] = maxLabel;
          }
        }
      }
  
      labels3 = [...newLabels]; // 更新
    }
}


function rgbToHsv1(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    let max = Math.max(r, g, b);
    let min = Math.min(r, g, b);
    let d = max - min;
    
    let h, s, v;
    v = max; // 明度 (V) は最大値

     // 彩度 (S) の計算（浮動小数点誤差防止）ex) console.log(0.1 + 0.2); // 0.30000000000000004
    s = (max === 0) ? 0 : Math.min(d / max, 1);

    // 色相 (H) の計算
    if (max === min) {
        h = 0; // 無彩色 (グレー・白・黒) の場合
    } else {
        if (max === r) {
            h = (g - b) / d;
            if (g < b) {
                h += 6; // 負の値を補正
            }
        } else if (max === g) {
            h = (b - r) / d + 2;
        } else { // max === b
            h = (r - g) / d + 4;
        }

        h *= Math.PI / 3; // 0〜2π [rad] に変換
    }
    hAfter1 = h;
    sAfter1 = s;
    vAfter1 = v;
    return  hAfter1, sAfter1, vAfter1;
}

function rgbToHsv2(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    let max = Math.max(r, g, b);
    let min = Math.min(r, g, b);
    let d = max - min;
    
    let h, s, v;
    v = max; // 明度 (V) は最大値

     // 彩度 (S) の計算（浮動小数点誤差防止）ex) console.log(0.1 + 0.2); // 0.30000000000000004
    s = (max === 0) ? 0 : Math.min(d / max, 1);

    // 色相 (H) の計算
    if (max === min) {
        h = 0; // 無彩色 (グレー・白・黒) の場合
    } else {
        if (max === r) {
            h = (g - b) / d;
            if (g < b) {
                h += 6; // 負の値を補正
            }
        } else if (max === g) {
            h = (b - r) / d + 2;
        } else { // max === b
            h = (r - g) / d + 4;
        }

        h *= Math.PI / 3; // 0〜2π [rad] に変換
    }
    hAfter2 = h;
    sAfter2 = s;
    vAfter2 = v;
    return  hAfter2, sAfter2, vAfter2;
}

// windowがリサイズされたときの処理
function windowResized() {
    let p5Canvas = document.getElementById("p5Canvas")
    let canvas = resizeCanvas(p5Canvas.clientWidth, p5Canvas.clientHeight, WEBGL)
    elInit()
    for (let i = 0; i < cellophaneNum; i++)cellophaneRemoveButtonFunction()
    initValue()
    camera(0, 0, 300, 0, 0, 0, 0, 1, 0);
    beforeColorCalculate()
}

// セロハンのDOMクラス
class Cellophane0 {
    constructor(n) {
        this.number = n
        let parentDiv = createDiv().parent("#cellophaneColabNum").id("cellophane-" + this.number).class("mb-1 pb-1")
        let inputGroup = createDiv().parent(parentDiv).class("input-group")
        let numSpan = createSpan(this.number + "組目の枚数").parent(inputGroup).class("input-group-text")
        let numInput = createInput(1, "number").parent(inputGroup).class("form-control").attribute("min", 1).id("numInput-" + this.number)
        let rotateSpan = createSpan(this.number + "組目の回転角").parent(inputGroup).class("input-group-text")
        let rotateInput = createInput(45, "number").parent(inputGroup).class("form-control").id("rotateInput-" + this.number)
        let opdSpan = createSpan(this.number + "組目の光路差").parent(inputGroup).class("input-group-text")
        let opdIInput = createInput(320, "number").parent(inputGroup).class("form-control").id("opdInput-" + this.number)
    }
}

class Cellophane {
    constructor(n,q) {
        this.number = n;
        this.numbers = q;
        let parentDiv = createDiv().parent("#cellophaneColabNum").id("cellophane-" + this.number).class("mb-1 pb-1");
        let inputGroup = createDiv().parent(parentDiv).class("input-group");
        createSpan(this.numbers + "組目の枚数").parent(inputGroup).class("input-group-text");
        createInput(1, "number").parent(inputGroup).class("form-control").attribute("min", 1).id("numInput-" + this.number);
        createSpan(this.numbers + "組目の回転角").parent(inputGroup).class("input-group-text");
        createInput(45, "number").parent(inputGroup).class("form-control").id("rotateInput-" + this.number);
        createSpan(this.numbers + "組目の光路差").parent(inputGroup).class("input-group-text");
        createInput(320, "number").parent(inputGroup).class("form-control").id("opdInput-" + this.number);
    }
}

class Cellophane1 {
    constructor(n) {
        this.number = n;
        let parentDiv = createDiv().parent("#cellophaneColabNum").id("cellophane-" + this.number).class("mb-1 pb-1");
        let inputGroup = createDiv().parent(parentDiv).class("input-group");
        createSpan(this.number + "組目の枚数").parent(inputGroup).class("input-group-text");
        createInput(1, "number").parent(inputGroup).class("form-control").attribute("min", 1).id("numInput-" + this.number);
        createSpan(this.number + "組目の回転角").parent(inputGroup).class("input-group-text");
        createInput(45, "number").parent(inputGroup).class("form-control").id("rotateInput-" + this.number);
        createSpan(this.number + "組目の光路差").parent(inputGroup).class("input-group-text");
        createInput(320, "number").parent(inputGroup).class("form-control").id("opdInput-" + this.number);
    }
}


let mainChartObj
let subChartObj

// HSV色空間分布の場合について
function drawGraph() {

    if (typeof mainChartObj !== 'undefined' && mainChartObj) {
        mainChartObj.destroy();
    }
    //データ
    let mainData = {
        labels: waveLengthArr,
        datasets: [
            {
                label: "シミュレーションのスペクトル",  //options.legend で凡例の表示・非表示を設定できる
                data: osArr,
                backgroundColor: "rgba(" + rAfter + "," + gAfter + "," + bAfter + ",0.5)",  //点の色
                borderColor: "rgba(" + rAfter + "," + gAfter + "," + bAfter + ",1)",
                pointRadius: 0,
                fill: 'start',
                showLine: true

            }, {
                label: "１枚目の偏光板を透過した時のスペクトル",  //options.legend で凡例の表示・非表示を設定できる
                data: osArrOrigin,
                backgroundColor: "rgba(" + rBefore + "," + gBefore + "," + bBefore + ",0.5)",  //点の色
                borderColor: "rgba(" + rBefore + "," + gBefore + "," + bBefore + ",1)",
                pointRadius: 0,
                fill: 'start',
                showLine: true

            },

        ],

    };

    //グラフの表示設定
    let mainOptions = {
        plugins: {
            legend: {
                labels: {
                    font: {
                        size: 16
                    }
                }
            },
            title: {
                display: true,
                text: '１枚目の偏光板を透過した後とシミュレーションのスペクトルの比較',
                font: {
                    size: 20
                }
            }
        },
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
            x: {
                display: true,
                title: {
                    display: true,
                    text: '波長(nm)',
                    font: {
                        size: 16
                    }
                },
                max: 750,
                min: 380,
                ticks: {
                    font: {
                        size: 14
                    }
                }
            },
            y: {
                display: true,
                title: {
                    display: true,
                    text: '強度(a.u.)',
                    font: {
                        size: 16
                    }
                },
                max: 1,
                min: 0,
                ticks: {
                    font: {
                        size: 14
                    }
                }
            },
        },
    };

    let mainChartsetup = {
        type: "scatter",
        data: mainData,
        options: mainOptions,
    };

    //canvasにグラフを描画
    //Chart.Scatter() で散布図になる
    let mainCtx = document.getElementById("mainSpectrumGraph");
    mainChartObj = new Chart(mainCtx, mainChartsetup);

}

function drawGraph2_1(x1,y1) {
    if (typeof mainChartObj !== 'undefined' && mainChartObj) {
        mainChartObj.destroy();
    }

    // 2次元データを格納する配列
       // 2次元データの例（x, y のペア）
       let osArr = [
        { x: x1, y: y1 },
    ]; // 実際のデータに置き換えてください

    // 円のデータを作成（360分割）
    let circleArr = [];
    for (let theta = 0; theta < 2 * Math.PI; theta += Math.PI / 180) { // 1度刻み
        circleArr.push({ x: Math.cos(theta), y: Math.sin(theta) });
    }

    // データ設定
    let mainData = {
        datasets: [
            {
                label: "各層の色座標(円の外側程鮮やかS=1)",
                data: osArr,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                borderColor: "rgba(200, 200, 200, 1)",
                pointRadius: 5,
                showLine: false
            },
            {
                label: "HSV色空間の境界",
                data: circleArr,
                borderColor: "red",
                borderWidth: 2,
                showLine: true, // 線として描画
                fill: false,
                pointRadius: 0 // 点を非表示
            }
        ],
    };

    // グラフのオプション設定
    let mainOptions = {
        plugins: {
            legend: { labels: { font: { size: 16 } } },
            title: { display: true, text: 'HSV色空間上での各層の色', font: { size: 20 } }
        },
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
            x: {
                display: true,
                title: { display: true, text: 'x', font: { size: 16 } },
                max: 1,
                min: -1,
                ticks: { font: { size: 14 }, stepSize: 0.1 }
            },
            y: {
                display: true,
                title: { display: true, text: 'y', font: { size: 16 } },
                max: 1,
                min: -1,
                ticks: { font: { size: 14 }, stepSize: 0.1 }
            },
        },
    };

    let mainChartsetup = {
        type: "scatter",
        data: mainData,
        options: mainOptions,
    };

    let mainCtx = document.getElementById("mainSpectrumGraph0");
    mainChartObj = new Chart(mainCtx, mainChartsetup);
}

function drawGraph2() {
    if (typeof mainChartObj !== 'undefined' && mainChartObj) {
        mainChartObj.destroy();
    }

    // 2次元データを格納する配列
    let osArr = [];
    for (let i = 0; i < colabNum; i++) {
        let x2 = sAfterak[i] * Math.cos(hAfterak[i]);
        let y2 = sAfterak[i] * Math.sin(hAfterak[i]);

        osArr.push({ x: x2, y: y2 });
    }

    // 円のデータを作成（360分割）
    let circleArr = [];
    for (let theta = 0; theta < 2 * Math.PI; theta += Math.PI / 180) { // 1度刻み
        circleArr.push({ x: Math.cos(theta), y: Math.sin(theta) });
    }

    // データ設定
    let mainData = {
        datasets: [
            {
                label: "各層の色座標(円の外側程鮮やかS=1)",
                data: osArr,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                borderColor: "rgba(200, 200, 200, 1)",
                pointRadius: 5,
                showLine: false
            },
            {
                label: "HSV色空間の境界",
                data: circleArr,
                borderColor: "red",
                borderWidth: 2,
                showLine: true, // 線として描画
                fill: false,
                pointRadius: 0 // 点を非表示
            }
        ],
    };

    // グラフのオプション設定
    let mainOptions = {
        plugins: {
            legend: { labels: { font: { size: 16 } } },
            title: { display: true, text: 'HSV色空間上での各層の色', font: { size: 20 } }
        },
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
            x: {
                display: true,
                title: { display: true, text: 'x', font: { size: 16 } },
                max: 1,
                min: -1,
                ticks: { font: { size: 14 }, stepSize: 0.1 }
            },
            y: {
                display: true,
                title: { display: true, text: 'y', font: { size: 16 } },
                max: 1,
                min: -1,
                ticks: { font: { size: 14 }, stepSize: 0.1 }
            },
        },
    };

    let mainChartsetup = {
        type: "scatter",
        data: mainData,
        options: mainOptions,
    };

    let mainCtx = document.getElementById("mainSpectrumGraph0");
    mainChartObj = new Chart(mainCtx, mainChartsetup);
}