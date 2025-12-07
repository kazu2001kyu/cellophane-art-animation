//normalにおける配列用意や画像の貼り付け, テープ幅の設定, 偏光板の表示など
function prenormal(){
    frameRate(60);
    tape_angle = new Array(colabNum).fill(0);
    tape_angle_cal = new Array(colabNum).fill(0);//配列の宣言(1枚目以降) 1,2,3,4,5..colabNum
    tape_number_cal = new Array(colabNum).fill(0);

    // テープ描画における条件設定(幅)
    angle_1 = atan2(100,slider.value());
    angle_2 = PI - atan2(100,slider.value());
    angle_3 = PI + atan2(100,slider.value());
    angle_4 = 2 * PI - atan2(100,slider.value());

    rotateY(180 * PI / 180) 
    // 背景色の設定
    background(rBefore,gBefore,bBefore);
    push();
    translate(-100, -100);
    image(img, 0, 0);
    pop();
    img.loadPixels;

    // 偏光板の描画
    createPolarizer(200, 0, 0, 0, 0)
    cellophaneNum = numInputFunction()
    if (polarizerSelect.value() == "平行ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 0)
    if (polarizerSelect.value() == "直交ニコル配置") createPolarizer(200, 0, 0, - 0.1 * cellophaneNum, 1)
}

// normalにおける, 組数1での色計算と配色の処理
function colabNum1_normal(){
    if (colabNum == 1) {
        let z = 0
        let i = 0;
        let num = i + 1
        let numInput = select("#numInput-" + num)
        let rotateInput = select("#rotateInput-" + num)
        createCellophane(numInput.value(), rotateInput.value(), z,angle_1)
        z += parseInt(numInput.value())
        //tape1枚のみに色を塗る
        rAfter1, gAfter1, bAfter1 = afterColorCalculate1()
        drawTape_1(rAfter1, gAfter1, bAfter1, rotateInput.value())
        img.updatePixels();
    }
}

// normalにおける, 組数2以上での色計算と配色の処理
function colabNum2_normal(){
    if (colabNum >= 2) {
        
        if (count2 === 0) {
            for (let i = 0; i < img.pixels.length; i += 4) {
                img.pixels[i] = 200;
                img.pixels[i + 1] =200;
                img.pixels[i + 2] = 200;
                img.pixels[i + 3] = 255; 
            }
            img.updatePixels();
            count2 == 1;
        }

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

        let check=0;
        for(let n=1; n<=colabNum;n++){ 
            let numInputValue = parseInt(select("#numInput-" + n).value()); // 数値型に変換
            let rotateInputValue = parseFloat(select("#rotateInput-" + n).value()); // 数値型に変換
        
            if (numInputValue !== last_otherCellophaneNums[n - 2]) {
                check++;
                last_otherCellophaneNums[n - 2] = numInputValue;
            }
            if (rotateInputValue !== last_targetAngles[n - 2]) {
                check++;
                last_targetAngles[n - 2] = rotateInputValue;
            }
        } 
        if(check>=1){
            BisDead = false;
            CisDead = false;
            Bcount= 0;
            Bdraw =0;
            DrawisDead = false;
            drawT=0;
            drawCount=0;
            calculate=0;
        }

        //枚数や角度が変更された際に再度分割計算しなおすためのコマンド(取り敢えずボタン?) //上にfunction(key..の用意)
        
        if(!BisDead){
            Bdraw++;
            if(Bcount==0){
             // rgbを格納する配列の初期化
            rAftera = new Array(Math.pow(2, colabNum)); //2024.6.17 colabNum修正 colabNum-1から
            gAftera = new Array(Math.pow(2, colabNum));
            bAftera = new Array(Math.pow(2, colabNum));
            Bcount+=1;
            }
        
            push();
            fill(255,0,0);
            ellipse(0,0,frameRate()*8,frameRate()*8);
            pop();
            if (frameRate() < 30) {
                Bsize = max(25, Bsize / 2); // フレームレートが低い場合、Bsizeを小さく
            } else {
                Bsize = min(1000, Bsize * 1.5); // フレームレートが高い場合、Bsizeを大きく
            }
        
            let start = (Bdraw-1)*Bsize;
            let end = min(Math.pow(2,colabNum),start+Bsize);
            for(let i=start;i<end;i++){
                //その枚数で生み出せる全ての色を生成(2角目以降)
                let binaryString =""
                binaryString = i.toString(2).padStart(colabNum, '0'); // colabNum=2 //00,01,10,11
                rAfter2,gAfter2,bAfter2= afterColorCalculates(binaryString,tape_angle_cal,tape_number_cal);
                rAftera[i] = rAfter2;
                gAftera[i] = gAfter2;
                bAftera[i] = bAfter2;
            }
            if(end ==math.pow(2,colabNum)){BisDead=true}
        }
        
        if(BisDead==true){
            if(!CisDead){
                let z = 0
                for (let i = 0; i < colabNum; i++) { //colabNumが3の場合, 0,1,2 (1,2,3枚)
                let num = i + 1
                let numInput = select("#numInput-" + num)
                let rotateInput = select("#rotateInput-" + num)
                createCellophane(numInput.value(), rotateInput.value(), z,angle_1)
                z += parseInt(numInput.value())
                tape_angle[i] = rotateInput.value(); //テープの全角度を収納する
                }
                drawTapes(tape_angle,rAftera,gAftera,bAftera,DrawisDead);
                img.updatePixels();
            }else{}
        }
    }
}