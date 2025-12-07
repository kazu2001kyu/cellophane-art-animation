//"画像塗分け"における配列用意や画像の貼り付け, テープ幅の設定, 偏光板の表示など
function prefilledimage(){
    frameRate(60);
    tape_angle = new Array(colabNum).fill(0);
    tape_angle_cal = new Array(colabNum).fill(0);//配列の宣言(1枚目以降) 1,2,3,4,5..colabNum
    tape_number_cal = new Array(colabNum).fill(0);

    // edige検出の為の処理
    thresholds = edgieSlider.value();

    // テープ描画における条件設定(幅)
    angle_1 = atan2(100,slider.value());
    angle_2 = PI - atan2(100,slider.value());
    angle_3 = PI + atan2(100,slider.value());
    angle_4 = 2 * PI - atan2(100,slider.value());

    // 回転の設定
    rotateY(180 * PI / 180) //本来回転時はrotateY(rotateTime * PI / 180)
    // 背景色の設定
    background(rBefore,gBefore,bBefore);
    push();
    translate(-100, -100);
    image(img2,0,0,200,200); // 画質を良くするために200,200のサイズ宣言は必要.
    pop();

    // 偏光板の描画
    createPolarizer(200, 0, 0, 0, 0)
    cellophaneNum = numInputFunction()
    if (polarizerSelect.value() == "平行ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 0)
    if (polarizerSelect.value() == "直交ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 1)
}

// "画像塗分けにおける, 組数1での色計算と配色の処理
function colabNum1_filledimage(){
    if (colabNum == 1) {
        let check=0;
        for(let n=1; n<=colabNum;n++){
            let numInputValue = parseInt(select("#numInput-" + n).value()); // 数値型に変換
            let rotateInputValue = parseFloat(select("#rotateInput-" + n).value()); // 数値型に変換
        
            if (numInputValue !== last_otherCellophaneNums[n-1]) {
                check++;
                last_otherCellophaneNums[n-1] = numInputValue;
            }
            if (rotateInputValue !== last_targetAngles[n-1]) {
                check++;
                last_targetAngles[n-1] = rotateInputValue;
            }
        } 
        if(lasthreshold!==thresholds){
            lasthreshold = thresholds;
            check++
        }
        
        if(num11!==0){
            check++
            num11=0
        }

        if(check>=1){
            Cluster1isDead = false;
        }

        if(!Cluster1isDead){
            rAfter1, gAfter1, bAfter1 = afterColorCalculate1()
            processClustering(rAfter1, gAfter1, bAfter1,thresholds) 
            hAfter1, sAfter1, vAfter1 = rgbToHsv1(rAfter1, gAfter1, bAfter1)
            Cluster1isDead=true;
        }
        // 位置情報の獲得
        x_1 = sAfter1*Math.cos(hAfter1);
        y_1 = sAfter1*Math.sin(hAfter1);
        //セロハン1枚のみにおけるグラフの表示(1点のみ)
        document.getElementById("mainSpectrumGraphParent").style.display = "none";
        document.getElementById("mainSpectrumGraphParent0").style.display = "block";
        drawGraph2_1(x_1,y_1);
    }
}

function processClustering(rAfter1a, gAfter1a, bAfter1a, thresholda) {
    img2 = copyimg.get(); // 元の画像をコピー（変更を防ぐ）
    img2.loadPixels();
    applyMedianFilter(); // メディアンフィルタ適用
    detectEdges(thresholda);
    dilateEdges();
    smoothLabels();
    let data = [];
    for(let i = 0; i<img2.pixels.length;i+=4){
        let r = img2.pixels[i+0];
        let g = img2.pixels[i+1];
        let b = img2.pixels[i+2];
        data.push([r,g,b]);
    }
    labels1=kmeans(data,2);  
    rAfterak = new Array(2).fill(0);
    gAfterak = new Array(2).fill(0);
    bAfterak = new Array(2).fill(0);
    rAfterak[1] = rAfter1a;
    gAfterak[1] = gAfter1a;
    bAfterak[1] = bAfter1a;
    //面積最大-枚数0枚のエリアの色について
    if(polarizerSelect.value() =="平行ニコル配置"){
        rAfterak[0] = rBefore
        gAfterak[0] = gBefore
        bAfterak[0] = bBefore
    } else if (polarizerSelect.value() =="直交ニコル配置"){
        rAfterak[0] = 0
        gAfterak[0] = 0
        bAfterak[0] = 0
    }

    img2.loadPixels();
    for (let y = 0; y < img2.height; y++) {
    for (let x = 0; x < img2.width; x++) {
        let index = (x + y * img2.width) * 4;
        if (edgePixels1[x + y * img2.width]) {
        img2.pixels[index] = 255;
        img2.pixels[index + 1] = 255;
        img2.pixels[index + 2] = 255;
        } else {
        let clusterIndex = labels1[x + y * img2.width];
        img2.pixels[index] = rAfterak[clusterIndex];
        img2.pixels[index + 1] = gAfterak[clusterIndex];
        img2.pixels[index + 2] = bAfterak[clusterIndex];
        }
    }
    }
    img2.updatePixels();
}

// "画像塗分けにおける, 組数2以上での色計算と配色の処理
function colabNum2_filledimage(){

    if (colabNum !== lastCluster) {
        console.log("colabNum changed. Restarting function.");

            // **配列サイズを調整**
        if (last_otherCellophaneNums.length !== colabNum) {
            last_otherCellophaneNums = new Array(colabNum).fill(0);
        }
        if (last_targetAngles.length !== colabNum) {
            last_targetAngles = new Array(colabNum).fill(0);
        }

        clusterCount = 0;  // 最初から再計算
        labels1 = [];       // ラベルのリセット
        lastCluster = colabNum; // 最新の値を保存
        return colabNum2_filledimage(); // 関数を最初から呼び直す
    }
    if(num11!==0){
        // **配列サイズを調整**
        if (last_otherCellophaneNums.length !== colabNum) {
            last_otherCellophaneNums = new Array(colabNum).fill(0);
        }
        if (last_targetAngles.length !== colabNum) {
            last_targetAngles = new Array(colabNum).fill(0);
        }

        clusterCount = 0;  // 最初から再計算
        labels1 = [];       // ラベルのリセット
        num11=0
        return colabNum2_filledimage(); // 関数を最初から呼び直す
    }

    if (colabNum >= 2) {
        if(clusterCount==0){
            lastCluster=colabNum;
            img2 = copyimg.get();
            img2.loadPixels();
            applyMedianFilter();

            let data = [];
            for(let i = 0; i<img2.pixels.length;i+=4){
                let r = img2.pixels[i+0];
                let g = img2.pixels[i+1];
                let b = img2.pixels[i+2];
                data.push([r,g,b]);
            }
            detectEdges(thresholds);
            dilateEdges();
            labels1 = kmeans(data,lastCluster+1); 
            clusterCount=1;
        }
        if(clusterCount==1){
            //組数が変更された際に再度分割計算しなおすためのコマンド
            if(colabNum!==lastValue){
                BisDead = false;
                CisDead = false;
                Bcount= 0;
                Bdraw =0;
                DrawisDead = false;
                drawT=0;
                drawCount=0;
                lastValue=colabNum;
                calculate=0;
            }
            
            let check = false;  // 変更があったかどうかを判定するためのフラグ
                for (let n = 0; n <colabNum; n++) {  
                    let numInputValue2 = parseInt(select("#numInput-" + (n+1)).value()); // 数値型に変換
                    let rotateInputValue2 = parseFloat(select("#rotateInput-" + (n+1)).value()); // 数値型に変換

                    if (numInputValue2 !== last_otherCellophaneNums[n]) {
                        last_otherCellophaneNums[n] = numInputValue2;
                        check = true;
                    }
                    if (rotateInputValue2 !== last_targetAngles[n]) {
                        last_targetAngles[n] = rotateInputValue2;
                        check = true;
                    }
                } 
                if (check) {  // 変更があった場合にのみリセット
                    BisDead = false;
                    CisDead = false;
                    Bcount = 0;
                    Bdraw = 0;
                    DrawisDead = false;
                    drawT = 0;
                    drawCount = 0;
                    calculate = 0;
                }

            //枚数や角度が変更された際に再度分割計算しなおすためのコマンド(取り敢えずボタン?) //上にfunction(key..の用意)
        
            if(!BisDead){
                Bdraw++;
                if(Bcount==0){
                // rgbを格納する配列の初期化
                rAfterak = new Array(colabNum).fill(0); 
                gAfterak = new Array(colabNum).fill(0);
                bAfterak = new Array(colabNum).fill(0);
                /// hsvを格納する配列の初期化
                hAfterak = new Array(colabNum).fill(0); 
                sAfterak = new Array(colabNum).fill(0);
                vAfterak = new Array(colabNum).fill(0);
                /// xyを格納する配列の初期化
                xdata = new Array(colabNum).fill(0); 
                ydata = new Array(colabNum).fill(0);
                Bcount+=1;
                }
                
                push();
                fill(255,0,0);
                ellipse(0,0,frameRate()*8,frameRate()*8);
                pop();

                for(let i=1;i<=colabNum;i++){
                    //その枚数で生み出せる全ての色を生成(2角目以降)
                    let binaryString =""
                    if(i==1){
                    //binaryString = (0).toString(2).padStart(colabNum, '0'); 
                    binaryString = "1".repeat(colabNum - i) + "0".repeat(i);
                    rAfter2,gAfter2,bAfter2 = afterColorCalculates(binaryString,tape_angle_cal,tape_number_cal);
                    hAfter2,sAfter2,vAfter2 = rgbToHsv2(rAfter2,gAfter2,bAfter2)
                    rAfterak[i] = rAfter2;
                    gAfterak[i] = gAfter2;
                    bAfterak[i] = bAfter2;
                    console.log(`i=${i} binaryString=${binaryString} => R:${rAfter2}, G:${gAfter2}, B:${bAfter2}`)
                    hAfterak[i] = hAfter2;
                    sAfterak[i] = sAfter2;
                    vAfterak[i] = vAfter2;
                    }else{
                        binaryString = "1".repeat(colabNum - i) + "0".repeat(i); 
                        rAfter2,gAfter2,bAfter2 = afterColorCalculates(binaryString,tape_angle_cal,tape_number_cal);
                        hAfter2,sAfter2,vAfter2 = rgbToHsv2(rAfter2,gAfter2,bAfter2)
                        rAfterak[i] = rAfter2;
                        gAfterak[i] = gAfter2;
                        bAfterak[i] = bAfter2;
                        console.log(`i=${i} binaryString=${binaryString} => R:${rAfter2}, G:${gAfter2}, B:${bAfter2}`);
                        hAfterak[i] = hAfter2;
                        sAfterak[i] = sAfter2;
                        vAfterak[i] = vAfter2;
                    }
                }
                BisDead=true
                push();
                fill(0,255,0);
                ellipse(0,0,frameRate()*8,frameRate()*8);
                pop();
            }
            if(BisDead==true){
                if(!CisDead){
                    smoothLabels();
                    img2.loadPixels();
                    //面積最大-枚数0枚のエリアの色について
                    if(polarizerSelect.value() =="平行ニコル配置"){
                        rAfter02 = rBefore
                        gAfter02 = gBefore
                        bAfter02 = bBefore
                    } else if (polarizerSelect.value() =="直交ニコル配置"){
                        rAfter02 = 0
                        gAfter02 = 0
                        bAfter02 = 0
                    }
                    //0枚の箇所(面積最大)の色データの保存 2025.7.08
                    rAfterak[0] = rAfter02
                    gAfterak[0] = gAfter02;
                    bAfterak[0] = bAfter02;
                    for (let y = 0; y < img2.height; y++) {
                        for (let x = 0; x < img2.width; x++) {
                            let index = (x + y * img2.width) * 4;
                            if (edgePixels1[x + y * img2.width]) {
                            img2.pixels[index] = 255; //2025.4.26 輪郭を最大枚数の際の色で塗るように変更.
                            img2.pixels[index + 1] =255;
                            img2.pixels[index + 2] = 255;
                            } else {
                            let clusterIndex = labels1[x + y * img2.width];
                            img2.pixels[index] = rAfterak[clusterIndex];; //2025.4.26 clucterIntexは[0~k-2],要素として[1~k-1]
                            img2.pixels[index + 1] = gAfterak[clusterIndex];
                            img2.pixels[index + 2] = bAfterak[clusterIndex];
                            }
                        }
                    }
                    img2.updatePixels();
                    CisDead=true;
                }else{ //hsv情報を位置情報へ変換
                    for(let i=0;i<colabNum;i++){
                        xdata[i] = sAfterak[i]*Math.cos(hAfterak[i]);
                        ydata[i] = sAfterak[i]*Math.sin(hAfterak[i]);
                    }
                    document.getElementById("mainSpectrumGraphParent").style.display = "none";
                    document.getElementById("mainSpectrumGraphParent0").style.display = "block";
                    //グラフの描画
                    drawGraph2();
                    }
            }
        }

       // 色と組数の関係を識別する為の表の作成
        for (let i = 1; i <=colabNum; i++){
        let r = rAfterak[i]
        let g = gAfterak[i]
        let b = bAfterak[i]
        push();
        stroke(0);
        translate(0, 0, -50)
        strokeWeight(2);
        fill(r,g,b);
        rect(-100,80-20*(i-1),10,10);   
        pop();
        }
    }
}

function colorRect(){
    for (let i = 0; i < colabNum; i++){
        let size = 50;
        let r = 50 //rAfterak[i]
        let g = 40// gAfterak[i]
        let b = 0 //bAfterak[i]
        push();
        fill(r,g,b);
        rect(150+i*size,150,size,size/3*2);
        pop();
    }
}

//白画像を定位置に配置し, pixelsの色を初期値にする処理. 入力画像のサイズを設定する処理
function createStartimg(){
    img.resize(200, 200);
    centerX = 100;
    centerY = 100;
    img.loadPixels();
    for (let i = 0; i < img.pixels.length; i += 4) {
        img.pixels[i] = 200;
        img.pixels[i + 1] = 200;
        img.pixels[i + 2] = 200;
        img.pixels[i + 3] = 255; // 7.13までは80
    }
    img.updatePixels();
}

function layerValue(){  
    getgridColabNum1 = colabNum //最終的なレイヤー1での組数
    grid1 = []
    for(let i=0;i<3;i++){
        grid1[i] = [];
        for(let j=1;j<=getgridColabNum1;j++){
            if(i==0){
                grid1[i][j-1] = select("#numInput-" + j) //枚数の保存
            } else if(i==1){
                grid1[i][j-1] = select("#rotateInput-" + j) //角度の保存
            } else if(i==2){
                grid1[i][j-1] = select("#opdInput-" + j)//光路差の保存
            }
        }
    } 
}


//レイヤー2用
//"画像塗分け"における配列用意や画像の貼り付け, テープ幅の設定, 偏光板の表示など
function prefilledimage2(){
    frameRate(60);
    tape_angle = new Array(colabNum).fill(0);
    tape_angle_cal = new Array(colabNum).fill(0);//配列の宣言(1枚目以降) 1,2,3,4,5..colabNum
    tape_number_cal = new Array(colabNum).fill(0);

    // edige検出の為の処理
    thresholds = edgieSlider.value();

    // テープ描画における条件設定(幅)
    angle_1 = atan2(100,slider.value());
    angle_2 = PI - atan2(100,slider.value());
    angle_3 = PI + atan2(100,slider.value());
    angle_4 = 2 * PI - atan2(100,slider.value());

    // 回転の設定
    rotateY(180 * PI / 180) 
    // 背景色の設定
    background(rBefore,gBefore,bBefore);
    push();
    translate(-100, -100);
    image(img3,0,0,200,200); // 画質を良くするために200,200のサイズ宣言は必要.
    pop();
    //img2.loadPixels();

    // 偏光板の描画
    createPolarizer(200, 0, 0, 0, 0)
    cellophaneNum = numInputFunction()
    if (polarizerSelect.value() == "平行ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 0)
    if (polarizerSelect.value() == "直交ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 1)
}

// "画像塗分けにおける, 組数1での色計算と配色の処理
function colabNum1_filledimage2(){
    if (colabNum == 1) {
        //frameRate(5);
        let check=0;
        for(let n=1; n<=colabNum;n++){
            let numInputValue = parseInt(select("#numInput-" + n).value()); // 数値型に変換
            let rotateInputValue = parseFloat(select("#rotateInput-" + n).value()); // 数値型に変換
        
            if (numInputValue !== last_otherCellophaneNums[n-1]) {
                check++;
                last_otherCellophaneNums[n-1] = numInputValue;
            }
            if (rotateInputValue !== last_targetAngles[n-1]) {
                check++;
                last_targetAngles[n-1] = rotateInputValue;
            }
        } 
        //edigeSliderの値の変更を認識
        if(lasthreshold!==thresholds){
            lasthreshold = thresholds;
            check++
        }
        if(num22!==0){
            check++
            num22=0
        }
        if(check>=1){
            Cluster1isDead = false;
        }

        if(!Cluster1isDead){
            rAfter1, gAfter1, bAfter1 = afterColorCalculate1()
            processClustering2(rAfter1, gAfter1, bAfter1,thresholds) 
            hAfter1, sAfter1, vAfter1 = rgbToHsv1(rAfter1, gAfter1, bAfter1)
            Cluster1isDead=true;
        }
        // 位置情報の獲得
        x_1 = sAfter1*Math.cos(hAfter1);
        y_1 = sAfter1*Math.sin(hAfter1);
        //セロハン1枚のみにおけるグラフの表示(1点のみ)
        document.getElementById("mainSpectrumGraphParent").style.display = "none";
        document.getElementById("mainSpectrumGraphParent0").style.display = "block";
        drawGraph2_1(x_1,y_1);
    }
}

function processClustering2(rAfter1a, gAfter1a, bAfter1a, thresholda) {
    //img2.resize(200,200);
    img3 = copyimg2.get(); // 元の画像をコピー（変更を防ぐ）
    img3.loadPixels();
    applyMedianFilter2(); // メディアンフィルタ適用
    detectEdges2(thresholda);
    dilateEdges2();
    smoothLabels2();
    let data = [];
    for(let i = 0; i<img3.pixels.length;i+=4){
        let r = img3.pixels[i+0];
        let g = img3.pixels[i+1];
        let b = img3.pixels[i+2];
        data.push([r,g,b]);
    }
    labels2=kmeans(data,2);  
    let count = {};
    for (let i = 0; i < labels2.length; i++) {
    let label = labels2[i];
    count[label] = (count[label] || 0) + 1;
    }
    console.log("Cluster counts:", count);
    rAfterak = new Array(2).fill(0);
    gAfterak = new Array(2).fill(0);
    bAfterak = new Array(2).fill(0);
    rAfterak[1] = rAfter1a;
    gAfterak[1] = gAfter1a;
    bAfterak[1] = bAfter1a;
    //面積最大-枚数0枚のエリアの色について
    if(polarizerSelect.value() =="平行ニコル配置"){
        rAfterak[0] = rBefore
        gAfterak[0] = gBefore
        bAfterak[0] = bBefore
    } else if (polarizerSelect.value() =="直交ニコル配置"){
        rAfterak[0] = 0
        gAfterak[0] = 0
        bAfterak[0] = 0
    }

    img3.loadPixels();
    for (let y = 0; y < img3.height; y++) {
    for (let x = 0; x < img3.width; x++) {
        let index = (x + y * img3.width) * 4;
        if (edgePixels2[x + y * img3.width]) {
        img3.pixels[index] = 255;
        img3.pixels[index + 1] = 255;
        img3.pixels[index + 2] = 255;
        } else {
        let clusterIndex = labels2[x + y * img3.width];
        img3.pixels[index] = rAfterak[clusterIndex];
        img3.pixels[index + 1] = gAfterak[clusterIndex];
        img3.pixels[index + 2] = bAfterak[clusterIndex];
        }
    }
    }
    img3.updatePixels();
}

// "画像塗分けにおける, 組数2以上での色計算と配色の処理
function colabNum2_filledimage2(){

    if (colabNum !== lastCluster) {
        console.log("colabNum changed. Restarting function.");


            // **配列サイズを調整**
        if (last_otherCellophaneNums.length !== colabNum) {
            last_otherCellophaneNums = new Array(colabNum).fill(0);
        }
        if (last_targetAngles.length !== colabNum) {
            last_targetAngles = new Array(colabNum).fill(0);
        }

        clusterCount = 0;  // 最初から再計算
        labels2 = [];       // ラベルのリセット
        lastCluster = colabNum; // 最新の値を保存
        return colabNum2_filledimage2(); // 関数を最初から呼び直す
    }
    if(num22!==0){
        // **配列サイズを調整**
        if (last_otherCellophaneNums.length !== colabNum) {
            last_otherCellophaneNums = new Array(colabNum).fill(0);
        }
        if (last_targetAngles.length !== colabNum) {
            last_targetAngles = new Array(colabNum).fill(0);
        }

        clusterCount = 0;  // 最初から再計算
        labels2 = [];       // ラベルのリセット
        //lastCluster = colabNum; // 最新の値を保存
        num22=0
        return colabNum2_filledimage2(); // 関数を最初から呼び直す
    }

    if (colabNum >= 2) {
        if(clusterCount==0){
            lastCluster=colabNum;
            img3 = copyimg2.get();
            //img2.resize(200,200); //追加
            img3.loadPixels();
            applyMedianFilter2();

            let data = [];
            for(let i = 0; i<img3.pixels.length;i+=4){
                let r = img3.pixels[i+0];
                let g = img3.pixels[i+1];
                let b = img3.pixels[i+2];
                data.push([r,g,b]);
            }
            detectEdges2(thresholds);
            dilateEdges2();
            labels2 = kmeans(data,lastCluster+1); //2025.4.26 輪郭に色をつけるため, 画像のクラスター数を-1
            clusterCount=1;
        }
        if(clusterCount==1){
            
            //組数が変更された際に再度分割計算しなおすためのコマンド
            if(colabNum!==lastValue){
                
                BisDead = false;
                CisDead = false;
                Bcount= 0;
                Bdraw =0;
                DrawisDead = false;
                drawT=0;
                drawCount=0;
                lastValue=colabNum;
                calculate=0;
                
            }
            
            let check = false;  // 変更があったかどうかを判定するためのフラグ
                for (let n = 0; n <colabNum; n++) {  
                    let numInputValue2 = parseInt(select("#numInput-" + (n+1)).value()); // 数値型に変換
                    let rotateInputValue2 = parseFloat(select("#rotateInput-" + (n+1)).value()); // 数値型に変換

                    if (numInputValue2 !== last_otherCellophaneNums[n]) {
                        last_otherCellophaneNums[n] = numInputValue2;
                        check = true;
                    }
                    if (rotateInputValue2 !== last_targetAngles[n]) {
                        last_targetAngles[n] = rotateInputValue2;
                        check = true;
                    }
                } 
                if (check) {  // 変更があった場合にのみリセット
                    BisDead = false;
                    CisDead = false;
                    Bcount = 0;
                    Bdraw = 0;
                    DrawisDead = false;
                    drawT = 0;
                    drawCount = 0;
                    calculate = 0;
                }

            //枚数や角度が変更された際に再度分割計算しなおすためのコマンド(取り敢えずボタン?) //上にfunction(key..の用意)
        
            if(!BisDead){
                Bdraw++;
                if(Bcount==0){
                // rgbを格納する配列の初期化
                rAfterak = new Array(colabNum).fill(0); 
                gAfterak = new Array(colabNum).fill(0);
                bAfterak = new Array(colabNum).fill(0);
                /// hsvを格納する配列の初期化
                hAfterak = new Array(colabNum).fill(0); 
                sAfterak = new Array(colabNum).fill(0);
                vAfterak = new Array(colabNum).fill(0);
                /// xyを格納する配列の初期化
                xdata = new Array(colabNum).fill(0); 
                ydata = new Array(colabNum).fill(0);
                Bcount+=1;
                }
                
                push();
                fill(255,0,0);
                ellipse(0,0,frameRate()*8,frameRate()*8);
                pop();

                for(let i=1;i<=colabNum;i++){
                    //その枚数で生み出せる全ての色を生成(2角目以降)
                    let binaryString =""
                    if(i==1){
                    binaryString = "1".repeat(colabNum - i) + "0".repeat(i);
                    rAfter2,gAfter2,bAfter2 = afterColorCalculates(binaryString,tape_angle_cal,tape_number_cal);
                    hAfter2,sAfter2,vAfter2 = rgbToHsv2(rAfter2,gAfter2,bAfter2)
                    console.log(`i=${i} binaryString=${binaryString} => R:${rAfter2}, G:${gAfter2}, B:${bAfter2}`)
                    rAfterak[i] = rAfter2;
                    gAfterak[i] = gAfter2;
                    bAfterak[i] = bAfter2;
                    hAfterak[i] = hAfter2;
                    sAfterak[i] = sAfter2;
                    vAfterak[i] = vAfter2;
                    }else{
                        binaryString = "1".repeat(colabNum - i) + "0".repeat(i);
                        rAfter2,gAfter2,bAfter2 = afterColorCalculates(binaryString,tape_angle_cal,tape_number_cal);
                        hAfter2,sAfter2,vAfter2 = rgbToHsv2(rAfter2,gAfter2,bAfter2)
                        console.log(`i=${i} binaryString=${binaryString} => R:${rAfter2}, G:${gAfter2}, B:${bAfter2}`)
                        rAfterak[i] = rAfter2;
                        gAfterak[i] = gAfter2;
                        bAfterak[i] = bAfter2;
                        hAfterak[i] = hAfter2;
                        sAfterak[i] = sAfter2;
                        vAfterak[i] = vAfter2;
                    }

                }
                BisDead=true
                push();
                fill(0,255,0);
                ellipse(0,0,frameRate()*8,frameRate()*8);
                pop();
            }
            if(BisDead==true){
                if(!CisDead){
                    smoothLabels2();
                    img3.loadPixels();
                    //面積最大-枚数0枚のエリアの色について
                    if(polarizerSelect.value() =="平行ニコル配置"){
                        rAfter02 = rBefore 
                        gAfter02 = gBefore
                        bAfter02 = bBefore
                    } else if (polarizerSelect.value() =="直交ニコル配置"){
                        rAfter02 = 0
                        gAfter02 = 0
                        bAfter02 = 0
                    }
                    //0枚の箇所(面積最大)の色データの保存 2025.7.08
                    rAfterak[0] = rAfter02
                    gAfterak[0] = gAfter02;
                    bAfterak[0] = bAfter02;
                    for (let y = 0; y < img3.height; y++) {
                        for (let x = 0; x < img3.width; x++) {
                            let index = (x + y * img3.width) * 4;
                            if (edgePixels2[x + y * img3.width]) {
                            img3.pixels[index] = 255; //2025.4.26 輪郭を最大枚数の際の色で塗るように変更.
                            img3.pixels[index + 1] =255;
                            img3.pixels[index + 2] = 255;
                            } else {
                            let clusterIndex = labels2[x + y * img3.width];
                            img3.pixels[index] = rAfterak[clusterIndex];; //2025.4.26 clucterIntexは[0~k-2],要素として[1~k-1]
                            img3.pixels[index + 1] = gAfterak[clusterIndex];
                            img3.pixels[index + 2] = bAfterak[clusterIndex];            
                            }
                        }
                    }
                    img3.updatePixels();
                    CisDead=true;
                }else{ //hsv情報を位置情報へ変換
                    for(let i=0;i<colabNum;i++){
                        xdata[i] = sAfterak[i]*Math.cos(hAfterak[i]);
                        ydata[i] = sAfterak[i]*Math.sin(hAfterak[i]);
                    }
                    document.getElementById("mainSpectrumGraphParent").style.display = "none";
                    document.getElementById("mainSpectrumGraphParent0").style.display = "block";
                    //グラフの描画
                    drawGraph2();
                    }
            }
        }

       // 色と組数の関係を識別する為の表の作成
        for (let i = 1; i <=colabNum; i++){
        let r = rAfterak[i]
        let g = gAfterak[i]
        let b = bAfterak[i]
        push();
        stroke(0);
        translate(0, 0, -50)
        strokeWeight(2);
        fill(r,g,b);
        rect(-100,80-20*(i-1),10,10);   
        pop();
        }
    }
}

function layerValue2(){  
    getgridColabNum2 = colabNum //最終的なレイヤー1での組数
    grid2 = []
    for(let i=0;i<3;i++){
        grid2[i] = [];
        for(let j=1;j<=getgridColabNum2;j++){
            if(i==0){
                grid2[i][j-1] = select("#numInput-"+(j)) //枚数の保存
            } else if(i==1){
                grid2[i][j-1] = select("#rotateInput-" + (j)) //角度の保存
            } else if(i==2){
                grid2[i][j-1] = select("#opdInput-" + j)//光路差の保存
            }
        }
    } 
}


//レイヤー3用
//"画像塗分け"における配列用意や画像の貼り付け, テープ幅の設定, 偏光板の表示など
function prefilledimage3(){
    frameRate(60);
    tape_angle = new Array(colabNum).fill(0);
    tape_angle_cal = new Array(colabNum).fill(0);//配列の宣言(1枚目以降) 1,2,3,4,5..colabNum
    tape_number_cal = new Array(colabNum).fill(0);

    // edige検出の為の処理
    thresholds = edgieSlider.value();

    // テープ描画における条件設定(幅)
    angle_1 = atan2(100,slider.value());
    angle_2 = PI - atan2(100,slider.value());
    angle_3 = PI + atan2(100,slider.value());
    angle_4 = 2 * PI - atan2(100,slider.value());

    // 回転の設定
    rotateY(180 * PI / 180) //本来回転時はrotateY(rotateTime * PI / 180)
    // 背景色の設定
    background(rBefore,gBefore,bBefore);
    push();
    translate(-100, -100);
    image(img4,0,0,200,200); // 画質を良くするために200,200のサイズ宣言は必要.
    pop();
    //img2.loadPixels();

    // 偏光板の描画
    createPolarizer(200, 0, 0, 0, 0)
    cellophaneNum = numInputFunction()
    if (polarizerSelect.value() == "平行ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 0)
    if (polarizerSelect.value() == "直交ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 1)
}

// "画像塗分けにおける, 組数1での色計算と配色の処理
function colabNum1_filledimage3(){
    if (colabNum == 1) {
        //frameRate(5);
        let check=0;
        for(let n=1; n<=colabNum;n++){
            let numInputValue = parseInt(select("#numInput-" + n).value()); // 数値型に変換
            let rotateInputValue = parseFloat(select("#rotateInput-" + n).value()); // 数値型に変換
        
            if (numInputValue !== last_otherCellophaneNums[n - 1]) {
                check++;
                last_otherCellophaneNums[n - 1] = numInputValue;
            }
            if (rotateInputValue !== last_targetAngles[n - 1]) {
                check++;
                last_targetAngles[n - 1] = rotateInputValue;
            }
        } 
        //edigeSliderの値の変更を認識
        if(lasthreshold!==thresholds){
            lasthreshold = thresholds;
            check++
        }
        if(num33!==0){
            check++
            num33=0
        }
        if(check>=1){
            Cluster1isDead = false;
        }

        if(!Cluster1isDead){
            rAfter1, gAfter1, bAfter1 = afterColorCalculate1()
            processClustering3(rAfter1, gAfter1, bAfter1,thresholds) 
            hAfter1, sAfter1, vAfter1 = rgbToHsv1(rAfter1, gAfter1, bAfter1)
            Cluster1isDead=true;
        }
        // 位置情報の獲得
        x_1 = sAfter1*Math.cos(hAfter1);
        y_1 = sAfter1*Math.sin(hAfter1);
        //セロハン1枚のみにおけるグラフの表示(1点のみ)
        document.getElementById("mainSpectrumGraphParent").style.display = "none";
        document.getElementById("mainSpectrumGraphParent0").style.display = "block";
        drawGraph2_1(x_1,y_1);
    }
}

function processClustering3(rAfter1a, gAfter1a, bAfter1a, thresholda) {
    img4 = copyimg3.get(); // 元の画像をコピー（変更を防ぐ）
    img4.loadPixels();
    applyMedianFilter3(); // メディアンフィルタ適用
    detectEdges3(thresholda);
    dilateEdges3();
    smoothLabels3();
    let data = [];
    for(let i = 0; i<img4.pixels.length;i+=4){
        let r = img4.pixels[i+0];
        let g = img4.pixels[i+1];
        let b = img4.pixels[i+2];
        data.push([r,g,b]);
    }
    labels3=kmeans(data,2);  
    rAfterak = new Array(2).fill(0);
    gAfterak = new Array(2).fill(0);
    bAfterak = new Array(2).fill(0);
    rAfterak[1] = rAfter1a;
    gAfterak[1] = gAfter1a;
    bAfterak[1] = bAfter1a;
    //面積最大-枚数0枚のエリアの色について
    if(polarizerSelect.value() =="平行ニコル配置"){
        rAfterak[0] = rBefore
        gAfterak[0] = gBefore
        bAfterak[0] = bBefore
    } else if (polarizerSelect.value() =="直交ニコル配置"){
        rAfterak[0] = 0
        gAfterak[0] = 0
        bAfterak[0] = 0
    }

    img4.loadPixels();
    for (let y = 0; y < img4.height; y++) {
    for (let x = 0; x < img4.width; x++) {
        let index = (x + y * img4.width) * 4;
        if (edgePixels3[x + y * img4.width]) {
        img4.pixels[index] = 255;
        img4.pixels[index + 1] = 255;
        img4.pixels[index + 2] = 255;
        } else {
        let clusterIndex = labels3[x + y * img4.width];
        img4.pixels[index] = rAfterak[clusterIndex];
        img4.pixels[index + 1] = gAfterak[clusterIndex];
        img4.pixels[index + 2] = bAfterak[clusterIndex];
        }
    }
    }
    img4.updatePixels();
}

// "画像塗分けにおける, 組数2以上での色計算と配色の処理
function colabNum2_filledimage3(){

    if (colabNum !== lastCluster) {
        console.log("colabNum changed. Restarting function.");


            // **配列サイズを調整**
        if (last_otherCellophaneNums.length !== colabNum) {
            last_otherCellophaneNums = new Array(colabNum).fill(0);
        }
        if (last_targetAngles.length !== colabNum) {
            last_targetAngles = new Array(colabNum).fill(0);
        }

        clusterCount = 0;  // 最初から再計算
        labels3 = [];       // ラベルのリセット
        lastCluster = colabNum; // 最新の値を保存
        return colabNum2_filledimage3(); // 関数を最初から呼び直す
    }
    if(num33!==0){
        if (last_otherCellophaneNums.length !== colabNum) {
            last_otherCellophaneNums = new Array(colabNum).fill(0);
        }
        if (last_targetAngles.length !== colabNum) {
            last_targetAngles = new Array(colabNum).fill(0);
        }

        clusterCount = 0;  // 最初から再計算
        labels3 = [];       // ラベルのリセット
        num33=0
        return colabNum2_filledimage3(); // 関数を最初から呼び直す
    }
    if (colabNum >= 2) {
        if(clusterCount==0){
            lastCluster=colabNum;
            img4 = copyimg3.get();
            //img2.resize(200,200); //追加
            img4.loadPixels();
            applyMedianFilter3();

            let data = [];
            for(let i = 0; i<img4.pixels.length;i+=4){
                let r = img4.pixels[i+0];
                let g = img4.pixels[i+1];
                let b = img4.pixels[i+2];
                data.push([r,g,b]);
            }
            detectEdges3(thresholds);
            dilateEdges3();
            labels3 = kmeans(data,lastCluster+1); 
            clusterCount=1;
        }
        if(clusterCount==1){
            //組数が変更された際に再度分割計算しなおすためのコマンド
            if(colabNum!==lastValue){
                BisDead = false;
                CisDead = false;
                Bcount= 0;
                Bdraw =0;
                DrawisDead = false;
                drawT=0;
                drawCount=0;
                lastValue=colabNum;
                calculate=0;
            }
            
            let check = false;  // 変更があったかどうかを判定するためのフラグ
                for (let n = 0; n <colabNum; n++) {  
                    let numInputValue2 = parseInt(select("#numInput-" + (n+1)).value()); // 数値型に変換
                    let rotateInputValue2 = parseFloat(select("#rotateInput-" + (n+1)).value()); // 数値型に変換

                    if (numInputValue2 !== last_otherCellophaneNums[n]) {
                        last_otherCellophaneNums[n] = numInputValue2;
                        check = true;
                    }
                    if (rotateInputValue2 !== last_targetAngles[n]) {
                        last_targetAngles[n] = rotateInputValue2;
                        check = true;
                    }
                } 
                if (check) {  // 変更があった場合にのみリセット
                    BisDead = false;
                    CisDead = false;
                    Bcount = 0;
                    Bdraw = 0;
                    DrawisDead = false;
                    drawT = 0;
                    drawCount = 0;
                    calculate = 0;
                }

            //枚数や角度が変更された際に再度分割計算しなおすためのコマンド(取り敢えずボタン?) //上にfunction(key..の用意)
        
            if(!BisDead){
                Bdraw++;
                if(Bcount==0){
                // rgbを格納する配列の初期化
                rAfterak = new Array(colabNum).fill(0); 
                gAfterak = new Array(colabNum).fill(0);
                bAfterak = new Array(colabNum).fill(0);
                /// hsvを格納する配列の初期化
                hAfterak = new Array(colabNum).fill(0); 
                sAfterak = new Array(colabNum).fill(0);
                vAfterak = new Array(colabNum).fill(0);
                /// xyを格納する配列の初期化
                xdata = new Array(colabNum).fill(0); 
                ydata = new Array(colabNum).fill(0);
                Bcount+=1;
                }
                
                push();
                fill(255,0,0);
                ellipse(0,0,frameRate()*8,frameRate()*8);
                pop();

                for(let i=1;i<=colabNum;i++){
                    //その枚数で生み出せる全ての色を生成(2角目以降)
                    let binaryString =""
                    if(i==1){
                    binaryString = "1".repeat(colabNum - i) + "0".repeat(i);
                    rAfter2,gAfter2,bAfter2 = afterColorCalculates(binaryString,tape_angle_cal,tape_number_cal);
                    hAfter2,sAfter2,vAfter2 = rgbToHsv2(rAfter2,gAfter2,bAfter2)
                    console.log(`i=${i} binaryString=${binaryString} => R:${rAfter2}, G:${gAfter2}, B:${bAfter2}`)
                    rAfterak[i] = rAfter2;
                    gAfterak[i] = gAfter2;
                    bAfterak[i] = bAfter2;
                    hAfterak[i] = hAfter2;
                    sAfterak[i] = sAfter2;
                    vAfterak[i] = vAfter2;
                    }else{
                        binaryString = "1".repeat(colabNum - i) + "0".repeat(i);
                        rAfter2,gAfter2,bAfter2 = afterColorCalculates(binaryString,tape_angle_cal,tape_number_cal);
                        hAfter2,sAfter2,vAfter2 = rgbToHsv2(rAfter2,gAfter2,bAfter2)
                        console.log(`i=${i} binaryString=${binaryString} => R:${rAfter2}, G:${gAfter2}, B:${bAfter2}`)
                        rAfterak[i] = rAfter2;
                        gAfterak[i] = gAfter2;
                        bAfterak[i] = bAfter2;
                        hAfterak[i] = hAfter2;
                        sAfterak[i] = sAfter2;
                        vAfterak[i] = vAfter2;
                    }
                }
                BisDead=true
                push();
                fill(0,255,0);
                ellipse(0,0,frameRate()*8,frameRate()*8);
                pop();
            }
            if(BisDead==true){
                if(!CisDead){
                    smoothLabels3();
                    img4.loadPixels();
                    //面積最大-枚数0枚のエリアの色について
                    if(polarizerSelect.value() =="平行ニコル配置"){
                        rAfter02 = rBefore
                        gAfter02 = gBefore
                        bAfter02 = bBefore
                    } else if (polarizerSelect.value() =="直交ニコル配置"){
                        rAfter02 = 0
                        gAfter02 = 0
                        bAfter02 = 0
                    }
                    //0枚の箇所(面積最大)の色データの保存 2025.7.08
                    rAfterak[0] = rAfter02
                    gAfterak[0] = gAfter02;
                    bAfterak[0] = bAfter02;
                    for (let y = 0; y < img4.height; y++) {
                        for (let x = 0; x < img4.width; x++) {
                            let index = (x + y * img4.width) * 4;
                            if (edgePixels3[x + y * img4.width]) {
                            img4.pixels[index] = 255; 
                            img4.pixels[index + 1] =255;
                            img4.pixels[index + 2] = 255;
                            } else {
                            let clusterIndex = labels3[x + y * img4.width];
                            img4.pixels[index] = rAfterak[clusterIndex];
                            img4.pixels[index + 1] = gAfterak[clusterIndex];
                            img4.pixels[index + 2] = bAfterak[clusterIndex];
                            }
                        }
                    }
                    img4.updatePixels();
                    CisDead=true;
                }else{ //hsv情報を位置情報へ変換
                    for(let i=0;i<colabNum;i++){
                        xdata[i] = sAfterak[i]*Math.cos(hAfterak[i]);
                        ydata[i] = sAfterak[i]*Math.sin(hAfterak[i]);
                    }
                    document.getElementById("mainSpectrumGraphParent").style.display = "none";
                    document.getElementById("mainSpectrumGraphParent0").style.display = "block";
                    //グラフの描画
                    drawGraph2();
                    }
            }
        }

       // 色と組数の関係を識別する為の表の作成
        for (let i = 1; i <=colabNum; i++){
        //background(255);
        let r = rAfterak[i]
        let g = gAfterak[i]
        let b = bAfterak[i]
        push();
        stroke(0);
        translate(0, 0, -50)
        strokeWeight(2);
        fill(r,g,b);
        rect(-100,80-20*(i-1),10,10);   
        pop();
        }
    }
}

function layerValue3(){  
    getgridColabNum3 = colabNum //最終的なレイヤー1での組数
    grid3 = [];
    for(let i=0;i<3;i++){
        grid3[i] = [];
        for(let j=1;j<=getgridColabNum3;j++){
            if(i==0){
                grid3[i][j-1] = select("#numInput-"+(j)) //枚数の保存
            } else if(i==1){
                grid3[i][j-1] = select("#rotateInput-" + (j)) //角度の保存
            } else if(i==2){
                grid3[i][j-1] = select("#opdInput-" + j) //光路差の保存
            }
        }
    } 
}



//総レイヤーでの描画
//"画像塗分け"における配列用意や画像の貼り付け, テープ幅の設定, 偏光板の表示など
function prefilledimage4(){
    frameRate(60);
    // 回転の設定
    rotateY(180 * PI / 180) /
    // 背景色の設定
    background(rBefore,gBefore,bBefore);
    push();
    translate(-100, -100);
    image(img5,0,0,200,200); // 画質を良くするために200,200のサイズ宣言は必要.
    pop();

    // 偏光板の描画
    createPolarizer(200, 0, 0, 0, 0)
    cellophaneNum = numInputFunction()
    if (polarizerSelect.value() == "平行ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 0)
    if (polarizerSelect.value() == "直交ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 1)
    
}

function OneTimeIDFunction(){
    //IDの作製
    for(let i=0;i<labels1.length;i++){
        indexTotal[i] = labels1[i].toString().padStart(2,"0")+labels2[i].toString().padStart(2,"0")+labels3[i].toString().padStart(2,"0")
    }
    counts ={};
    for(let i=0;i<indexTotal.length;i++){
        let item = indexTotal[i];
        counts[item] = (counts[item]||0)+1;
    }

    //keys = Object.keys(counts); // 全IDの収納
    // 事前準備: keys の各要素 → インデックス のマッピング
    // IDの収納とユニーク化をindexTotal登場順で
    let keysSet = new Set();
    keys = [];
    for (let i = 0; i < indexTotal.length; i++) {
    let id = indexTotal[i];
    if (!keysSet.has(id)) {
        keysSet.add(id);
        keys.push(id);
    }
    }
    keyToIndex = {};
    for (let i = 0; i < keys.length; i++) {
        keyToIndex[keys[i]] = i;
    }
    Bcount=0;
}

function OneTimeColorFunction(){
    if(Bcount==0){
    // rgbを格納する配列の初期化 
    rAfterak = new Array(keys.length).fill(0); 
    gAfterak = new Array(keys.length).fill(0);
    bAfterak = new Array(keys.length).fill(0);
    Bcount+=1;

    }
    if(Bcount==1){
    if(!colorCal){ // IDに対応した色の計算

        for(let i=0; i<keys.length;i++){
            let a = parseInt(keys[i].slice(0,2),10); // 1組目の組数
            let b = parseInt(keys[i].slice(2,4),10); // 2組目の組数
            let c = parseInt(keys[i].slice(4,6),10); // 3組目の組数
            let z = a+b+c;
            if(z==0){
                jPoint = i;
            }
            if(z>=1){
            rAfter2,gAfter2,bAfter2=afterColorCalculate4(a,b,c);
            // a, b, c の入力値と、rgbの結果をまとめて表示
            console.log("afterColorCalculate4 input:", a, b, c, "→ output RGB:", rAfter2, gAfter2, bAfter2);
            rAfterak[i] = rAfter2;
            gAfterak[i] = gAfter2;
            bAfterak[i] = bAfter2;
            }
        }
        colorCol=true;
    }
    if(!colorPaint){ // 各セルでIDによる色分け.
        img5.loadPixels();
            //面積最大-枚数0枚のエリアの色について
            if(polarizerSelect.value() =="平行ニコル配置"){
                rAfter02 = rBefore;
                gAfter02 = gBefore;
                bAfter02 = bBefore;
            } else if (polarizerSelect.value() =="直交ニコル配置"){
                rAfter02 = 0;
                gAfter02 = 0;
                bAfter02 = 0;
            }
        //0枚の箇所(面積最大)の色データの保存 
            rAfterak[jPoint] = rAfter02
            gAfterak[jPoint] = gAfter02;
            bAfterak[jPoint] = bAfter02;
                    for (let y = 0; y < img5.height; y++) {
                        for (let x = 0; x < img5.width; x++) {
                            let index = (x + y * img5.width) * 4;
                            if (edgePixels1[x + y * img5.width]||edgePixels2[x + y * img5.width]||edgePixels3[x + y * img5.width]) {
                            img5.pixels[index] = 255; //2025.4.26 輪郭を最大枚数の際の色で塗るように変更.
                            img5.pixels[index + 1] =255;
                            img5.pixels[index + 2] = 255;
                            } else {
                            //各セルとIDの判定
                            let id = indexTotal[x + y * img5.width]; //現セルのIDを確認.
                            let indexInKeys = keyToIndex[id]; //辞書型により, インデックス番号を取得
                            img5.pixels[index] = rAfterak[indexInKeys];
                            img5.pixels[index + 1] = gAfterak[indexInKeys];
                            img5.pixels[index + 2] = bAfterak[indexInKeys];
                            }
                        }
                    }
                    img5.updatePixels();
                    colorPaint=true;
                }
    }


}