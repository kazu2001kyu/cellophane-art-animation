// 外部ファイルの読み込み
function preload() {
    cmfTable = loadTable("/simulations/2025_cellophane-art_animation/data/cmf.csv", "csv", "header") // 等色関数のデータ
    osTable = loadTable("/simulations/2025_cellophane-art_animation/data/os_PC2_new_6.18.csv", "csv", "header") // 偏光板を一枚通したときの波長毎の強度分布 PC-最新
    dTable = loadTable("/simulations/2025_cellophane-art_animation/data/data_d_100_film3.csv", "csv", "header")//光路差の分散特性(380nmで100に規格化)
    rTable = loadTable("/simulations/2025_cellophane-art_animation/data/R.csv", "csv", "header")//偏光板2枚目による強度補正分のdata
    img = loadImage("white.png");
    img2 = loadImage("ネコ2.png");
    img3 = loadImage("花7.png");
    img4 = loadImage("月.png");
    img5 = loadImage("white.png");
}

// ★ setup関数
function setup() {
    fullScreen()
    elCreate()
    elInit()
    initValue()
    rBefore, gBefore, bBefore = beforeColorCalculate()
    camera(0, 0, 300, 0, 0, 0, 0, 1, 0);
    createStartimg()
    createSliderandRadio()
}

// ★ draw関数
function draw() {
    currentValue = radioLayer.value(); 
    if(radio.value()==="normal"){
        radius =111;
        prenormal()
        colabNum1_normal();
        colabNum2_normal();
        if(lineradio.value()==="補助線あり"){
            checked();
        }else{}
        rAfter, gAfter, bAfter = afterColorCalculate()
        document.getElementById("mainSpectrumGraphParent0").style.display = "none";
        document.getElementById("mainSpectrumGraphParent").style.display = "block";
        // グラフの描画
        drawGraph()
    } else if(radio.value()==="画像塗分け"){  
            if(radioLayer.value()==="第1レイヤー"){
                radius = 235;
                if(num1!==0){
                    console.log("if文の中が実行されました。num1の値:", num1);
                    let now = colabNum
                    for(let i=1; i<=now;i++){
                        cellophaneRemoveButtonFunction()
                    }
                    cellophaneAddButtonFunction()
                    num2 = 1;
                    num3 = 1;
                    num1 = 0;
                }
                prefilledimage();
                colabNum1_filledimage();
                if (colabNum >= 2) {
                colabNum2_filledimage();
                }
                if(onoffRadio.value()=="Save"){
                layerValue();//データの保存
                }
                if(lineradio.value()==="補助線あり"){
                    checked();}else{}
            
                }
            else if(radioLayer.value()==="第2レイヤー"){
                radius = 235; 
                if(num2!==0){
                    console.log("if文の中が実行されました。num2の値:", num2);
                    let now = colabNum
                    for(let i=1; i<=now;i++){
                        cellophaneRemoveButtonFunction()
                    }
                    cellophaneAddButtonFunction()
                    num1 = 1;
                    num3 = 1;
                    num2 = 0;
                }
                prefilledimage2();
                colabNum1_filledimage2()
                if (colabNum >= 2) {
                colabNum2_filledimage2()
                }
                if(onoffRadio.value()=="Save"){
                layerValue2();//データの保存
                }
                if(lineradio.value()==="補助線あり"){
                    checked();}else{}
                
                }
            else if(radioLayer.value()==="第3レイヤー"){
                radius = 235; 
                if(num3!==0){
                    console.log("if文の中が実行されました。num3の値:", num3);
                    let now = colabNum
                    for(let i=1; i<=now;i++){
                        cellophaneRemoveButtonFunction()
                    }
                    cellophaneAddButtonFunction()
                    num1 = 1;
                    num2 = 1;
                    num3 = 0;
                }
                prefilledimage3();
                colabNum1_filledimage3()
                if (colabNum >= 2) {
                colabNum2_filledimage3()
                }
                if(onoffRadio.value()=="Save"){
                layerValue3();//データの保存
                }
                if(lineradio.value()==="補助線あり"){
                    checked();}else{}
            
                }
            else if(radioLayer.value()==="総レイヤー"){
                radius = 235; 
                prefilledimage4();
                // 各レイヤーのlabelsよりIDを作製.
                    // ★ 総レイヤーに切り替わった瞬間だけ実行
                if (prevRadioLayerValue !== "総レイヤー") {
                    // 1回だけ実行したい処理-IDの作製
                    OneTimeIDFunction();
                    OneTimeColorFunction();
                }
                if(lineradio.value()==="補助線あり"){
                    checked();}else{}
                }
        prevRadioLayerValue = currentValue;
        }
    prevRadioLayerValue = currentValue;
}

